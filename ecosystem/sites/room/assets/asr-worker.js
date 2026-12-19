/* Распознавание речи в браузере: Whisper (transformers.js, Apache-2.0) в отдельном потоке.
   Звук не уходит с устройства; из сети скачиваются только файлы модели (Hugging Face) и движка (jsDelivr) — один раз, дальше из кэша. */
let asr = null, loaded = "";
self.onmessage = async (e) => {
  const m = e.data || {};
  try {
    if (m.type === "run") {
      const { pipeline, env } = await import("./vendor/transformers.min.js");
      env.allowLocalModels = false;
      if (!asr || loaded !== m.model) {
        asr = await pipeline("automatic-speech-recognition", m.model, {
          dtype: "q8", device: "wasm",
          progress_callback: (p) => { if (p.status === "progress" && p.total) self.postMessage({ type: "load", file: p.file, loaded: p.loaded, total: p.total }); },
        });
        loaded = m.model;
      }
      self.postMessage({ type: "ready" });
      const opt = { return_timestamps: true, chunk_length_s: 30, stride_length_s: 5, task: "transcribe" };
      if (m.language && m.language !== "auto") opt.language = m.language;
      const out = await asr(m.audio, opt);
      self.postMessage({ type: "done", text: out.text, chunks: out.chunks || [] });
    }
  } catch (err) {
    self.postMessage({ type: "error", message: String(err && err.message || err) });
  }
};
