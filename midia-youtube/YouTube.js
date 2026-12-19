#!/usr/bin/env node
/**
 * baixar-youtube.js
 * Script completo em Node.js usando yt-dlp + ffmpeg para baixar
 * video (MP4) ou apenas audio (MP3) a partir de um link do YouTube.
 *
 * Exemplos:
 *   node baixar-youtube.js "https://youtu.be/VIDEO_ID"
 *   node baixar-youtube.js "https://youtu.be/VIDEO_ID" --audio
 *   node baixar-youtube.js "https://youtu.be/VIDEO_ID" --quality 720 --out ./downloads
 */

const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

function parseArgs(argv) {
  const args = argv.slice(2);
  const opts = {
    url: "",
    audioOnly: false,
    quality: "1080",
    outDir: path.resolve(process.cwd(), "downloads")
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--audio" || arg === "-a") {
      opts.audioOnly = true;
    } else if (arg === "--quality" || arg === "-q") {
      opts.quality = args[i + 1] || "1080";
      i += 1;
    } else if (arg === "--out" || arg === "-o") {
      opts.outDir = path.resolve(process.cwd(), args[i + 1] || "downloads");
      i += 1;
    } else if (!arg.startsWith("-") && !opts.url) {
      opts.url = arg;
    }
  }
  return opts;
}

function validarUrlYoutube(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    return ["youtube.com", "m.youtube.com", "youtu.be", "music.youtube.com"].includes(host);
  } catch {
    return false;
  }
}

function rodarYtDlp(ytDlpArgs) {
  return new Promise((resolve, reject) => {
    const proc = spawn("yt-dlp", ytDlpArgs, { stdio: "inherit" });
    proc.on("error", (err) => {
      if (err.code === "ENOENT") {
        reject(new Error("yt-dlp nao encontrado no PATH. Rode primeiro o install.sh."));
      } else {
        reject(err);
      }
    });
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`yt-dlp finalizou com codigo ${code}.`));
    });
  });
}

async function main() {
  const opts = parseArgs(process.argv);

  if (!opts.url || !validarUrlYoutube(opts.url)) {
    console.error("Uso: node baixar-youtube.js <URL_DO_YOUTUBE> [--audio] [--quality 720|1080] [--out ./pasta]");
    process.exit(1);
  }

  fs.mkdirSync(opts.outDir, { recursive: true });

  const templateSaida = path.join(opts.outDir, "%(title)s [%(id)s].%(ext)s");
  const baseArgs = [
    "--no-playlist",
    "--no-warnings",
    "-o",
    templateSaida
  ];

  const finalArgs = opts.audioOnly
    ? [
        ...baseArgs,
        "-x",
        "--audio-format",
        "mp3",
        "--audio-quality",
        "0",
        opts.url
      ]
    : [
        ...baseArgs,
        "-f",
        `bv*[height<=${Number(opts.quality) || 1080}]+ba/b[height<=${Number(opts.quality) || 1080}]/b`,
        "--merge-output-format",
        "mp4",
        opts.url
      ];

  console.log("Iniciando download:", opts.url);
  await rodarYtDlp(finalArgs);
  console.log("Concluido. Arquivos salvos em:", opts.outDir);
}

main().catch((err) => {
  console.error("Erro:", err.message);
  process.exit(1);
});
