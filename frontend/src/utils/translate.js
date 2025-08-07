export const translateText = async (text, targetLang = "en") => {
  try {
    const detectRes = await fetch("https://translate.argosopentech.com/detect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: text }),
    });

    const detected = await detectRes.json();
    const sourceLang = detected[0]?.language || "auto";

    const finalTarget = sourceLang === "ar" ? "en" : "ar";

    const res = await fetch("https://translate.argosopentech.com/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: text,
        source: sourceLang,
        target: finalTarget,
        format: "text",
      }),
    });

    const data = await res.json();
    return data.translatedText;
  } catch (err) {
    console.error(" Translation Failed:", err);
    return null;
  }
};
