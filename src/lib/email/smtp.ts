import tls from "node:tls";

type SmtpMessage = {
  to: string;
  subject: string;
  text: string;
};

function mailEnv() {
  const user = (process.env.GMAIL_USER ?? "").trim();
  const password = (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user) || !password) {
    throw new Error("Gmail is not configured");
  }
  return { user, password, from: `HRTaxAppeal.com <${user}>` };
}

function messageData(from: string, message: SmtpMessage) {
  const text = message.text
    .replace(/\r?\n/g, "\r\n")
    .split("\r\n")
    .map((line) => (line.startsWith(".") ? `.${line}` : line))
    .join("\r\n");
  return [
    `From: ${from}`,
    `To: ${message.to}`,
    `Subject: ${message.subject.replace(/[\r\n]+/g, " ").trim()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    text,
    ".",
    "",
  ].join("\r\n");
}

export function sendSmtpMail(message: SmtpMessage) {
  const env = mailEnv();
  const to = message.to.trim().replace(/[\r\n]/g, "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new Error("Recipient email is invalid");

  return new Promise<void>((resolve, reject) => {
    const socket = tls.connect({ host: "smtp.gmail.com", port: 465, servername: "smtp.gmail.com" });
    let buffer = "";
    let step = 0;
    let settled = false;
    const steps: Array<(code: number, text: string) => string | null> = [];

    function done(error?: Error) {
      if (settled) return;
      settled = true;
      socket.end();
      if (error) reject(error);
      else resolve();
    }

    function onReply(code: number, text: string) {
      if (settled) return;
      const next = steps[step];
      if (!next) return done(new Error(`Unexpected SMTP reply ${code}`));
      step += 1;
      try {
        const line = next(code, text);
        if (line) socket.write(line);
      } catch (error) {
        done(error instanceof Error ? error : new Error(String(error)));
      }
    }

    const b64 = (value: string) => Buffer.from(value).toString("base64");
    steps.push(
      (code, text) => {
        if (code !== 220) throw new Error(`SMTP greeting failed: ${text}`);
        return "EHLO hrtaxappeal\r\n";
      },
      (code, text) => {
        if (code !== 250) throw new Error(text);
        return "AUTH LOGIN\r\n";
      },
      (code, text) => {
        if (code !== 334) throw new Error(`SMTP login was refused: ${text}`);
        return `${b64(env.user)}\r\n`;
      },
      (code, text) => {
        if (code !== 334) throw new Error(`SMTP username was refused: ${text}`);
        return `${b64(env.password)}\r\n`;
      },
      (code, text) => {
        if (code !== 235) throw new Error(`Mailbox login failed: ${text}`);
        return `MAIL FROM:<${env.user}>\r\n`;
      },
      (code, text) => {
        if (code !== 250) throw new Error(text);
        return `RCPT TO:<${to}>\r\n`;
      },
      (code, text) => {
        if (code !== 250) throw new Error(text);
        return "DATA\r\n";
      },
      (code, text) => {
        if (code !== 354) throw new Error(text);
        return messageData(env.from, { ...message, to });
      },
      (code, text) => {
        if (code !== 250) throw new Error(text);
        return "QUIT\r\n";
      },
      (code, text) => {
        done(code === 221 ? undefined : new Error(text));
        return null;
      },
    );

    socket.setTimeout(20_000, () => done(new Error("SMTP timed out.")));
    socket.on("error", (error) => done(error));
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      while (!settled) {
        const lines = buffer.split("\r\n");
        let replyEnd = -1;
        for (let index = 0; index < lines.length - 1; index += 1) {
          if (/^\d{3} /.test(lines[index] ?? "")) {
            replyEnd = index;
            break;
          }
        }
        if (replyEnd < 0) break;
        const replyLines = lines.slice(0, replyEnd + 1);
        buffer = lines.slice(replyEnd + 1).join("\r\n");
        const last = replyLines[replyLines.length - 1] ?? "";
        onReply(Number(last.slice(0, 3)), replyLines.join("\n"));
      }
    });
  });
}
