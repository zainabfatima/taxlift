const encoder = new TextEncoder();
const decoder = new TextDecoder();

export type OutboundMail = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

function gmailUser() {
  const user = Deno.env.get("GMAIL_USER")?.trim() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user)) throw new Error("GMAIL_USER is not set to an email address");
  return user;
}

function gmailPassword() {
  const pass = (Deno.env.get("GMAIL_APP_PASSWORD") ?? "").replace(/\s+/g, "");
  if (!pass) throw new Error("GMAIL_APP_PASSWORD is not set");
  return pass;
}

function bytes(text: string) {
  return encoder.encode(text);
}

function base64(text: string) {
  let binary = "";
  for (const byte of bytes(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function wrapBase64(text: string) {
  return base64(text).replace(/.{1,76}/g, (line) => `${line}\r\n`).trimEnd();
}

class TlsSession {
  private buffer = "";

  constructor(private conn: Deno.TlsConn) {}

  async readCount(count: number) {
    let result = "";
    while (result.length < count) {
      if (this.buffer.length > 0) {
        const take = Math.min(count - result.length, this.buffer.length);
        result += this.buffer.slice(0, take);
        this.buffer = this.buffer.slice(take);
        continue;
      }
      const chunk = new Uint8Array(8192);
      const read = await this.conn.read(chunk);
      if (read === null || read <= 0) throw new Error("Connection closed");
      this.buffer += decoder.decode(chunk.subarray(0, read));
    }
    return result;
  }

  async readLine() {
    while (!this.buffer.includes("\r\n")) {
      const chunk = new Uint8Array(8192);
      const read = await this.conn.read(chunk);
      if (read === null || read <= 0) throw new Error("Connection closed");
      this.buffer += decoder.decode(chunk.subarray(0, read));
    }
    const index = this.buffer.indexOf("\r\n");
    const line = this.buffer.slice(0, index);
    this.buffer = this.buffer.slice(index + 2);
    return line;
  }

  async readSmtp() {
    const lines: string[] = [];
    while (true) {
      const line = await this.readLine();
      lines.push(line);
      if (/^\d{3} /.test(line)) return lines.join("\n");
    }
  }

  async expect(code: number) {
    const response = await this.readSmtp();
    if (Number(response.slice(0, 3)) !== code) throw new Error(`SMTP ${response.slice(0, 80)}`);
    return response;
  }

  async command(line: string, code: number) {
    await this.conn.write(bytes(`${line}\r\n`));
    return this.expect(code);
  }

  write(line: string) {
    return this.conn.write(bytes(`${line}\r\n`));
  }

  close() {
    this.conn.close();
  }
}

function mime(mail: OutboundMail, from: string) {
  const boundary = `hrtax_${Date.now().toString(36)}`;
  const html = mail.html ?? `<p>${mail.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>")}</p>`;
  return [
    `From: HRTaxAppeal.com <${from}>`,
    `To: ${mail.to}`,
    `Subject: ${mail.subject.replace(/[\r\n]+/g, " ").trim()}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrapBase64(mail.text),
    "",
    `--${boundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrapBase64(html),
    "",
    `--${boundary}--`,
    "",
  ].join("\r\n");
}

export async function sendGmail(mail: OutboundMail) {
  if (/[\r\n]/.test(mail.to) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.to)) {
    throw new Error("Recipient email is invalid");
  }
  const user = gmailUser();
  const pass = gmailPassword();
  const conn = await Deno.connectTls({ hostname: "smtp.gmail.com", port: 465 });
  const smtp = new TlsSession(conn);
  try {
    await smtp.expect(220);
    await smtp.command("EHLO localhost", 250);
    await smtp.command("AUTH LOGIN", 334);
    await smtp.command(base64(user), 334);
    await smtp.command(base64(pass), 235);
    await smtp.command(`MAIL FROM:<${user}>`, 250);
    await smtp.command(`RCPT TO:<${mail.to}>`, 250);
    await smtp.command("DATA", 354);
    const stuffed = mime(mail, user)
      .split("\r\n")
      .map((line) => (line.startsWith(".") ? `.${line}` : line))
      .join("\r\n");
    await smtp.command(`${stuffed}\r\n.`, 250);
    await smtp.command("QUIT", 221);
  } finally {
    smtp.close();
  }
}

export type InboundMail = {
  messageId: string;
  fromEmail: string;
  subject: string;
  bodyText: string;
  receivedAt: string | null;
};

function headerValue(headers: string, name: string) {
  const match = headers.match(new RegExp(`^${name}:\\s*(.+)$`, "im"));
  return match?.[1]?.trim() ?? "";
}

function emailAddress(value: string) {
  const match = value.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match?.[0] ?? value;
}

async function readImap(session: TlsSession) {
  let chunk = await session.readLine();
  while (chunk.startsWith("*")) {
    const literal = chunk.match(/\{(\d+)\}$/);
    if (literal) await session.readCount(Number(literal[1]));
    chunk = await session.readLine();
  }
  return chunk;
}

export async function readUnseenGmail(limit = 15): Promise<InboundMail[]> {
  const user = gmailUser();
  const pass = gmailPassword();
  const conn = await Deno.connectTls({ hostname: "imap.gmail.com", port: 993 });
  const imap = new TlsSession(conn);
  const messages: InboundMail[] = [];
  try {
    await imap.readLine();
    await imap.write(`a1 LOGIN ${JSON.stringify(user)} ${JSON.stringify(pass)}`);
    const login = await readImap(imap);
    if (!login.startsWith("a1 OK")) throw new Error("IMAP login failed");
    await imap.write("a2 SELECT INBOX");
    const selected = await readImap(imap);
    if (!selected.startsWith("a2 OK")) throw new Error("IMAP inbox failed");
    await imap.write('a3 SEARCH UNSEEN SUBJECT "HRTaxAppeal"');
    const searchLines: string[] = [];
    let searchDone = "";
    while (!searchDone) {
      const line = await imap.readLine();
      if (line.startsWith("* SEARCH")) searchLines.push(line);
      else searchDone = line;
    }
    if (!searchDone.startsWith("a3 OK")) throw new Error("IMAP search failed");
    const ids = searchLines.join(" ").replace("* SEARCH", "").trim().split(/\s+/).filter(Boolean).slice(0, limit);
    for (const id of ids) {
      await imap.write(`a4 FETCH ${id} (BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE MESSAGE-ID)] BODY.PEEK[TEXT]<0.6000>)`);
      let header = "";
      let body = "";
      while (true) {
        const line = await imap.readLine();
        if (line.startsWith("a4 ")) break;
        const literal = line.match(/\{(\d+)\}$/);
        if (!literal) continue;
        const raw = await imap.readCount(Number(literal[1]));
        if (!header) header = raw;
        else body = raw;
      }
      const messageId = headerValue(header, "Message-ID") || `imap-${id}-${headerValue(header, "Date")}`;
      messages.push({
        messageId,
        fromEmail: emailAddress(headerValue(header, "From")),
        subject: headerValue(header, "Subject"),
        bodyText: body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 4000),
        receivedAt: headerValue(header, "Date") || null,
      });
      await imap.write(`a5 STORE ${id} +FLAGS (\\Seen)`);
      await readImap(imap);
    }
    await imap.write("a6 LOGOUT");
  } finally {
    imap.close();
  }
  return messages;
}
