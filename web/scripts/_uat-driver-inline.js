window.__uat = (() => {
  const words = [
    ["Mã akyé", "Good morning"],
    ["Yaa nùà", "Hello! (reply to a greeting)"],
    ["nùà", "brother, sister"],
    ["Wò hó tẹ sétî?", "How are you?"],
    ["Mɛ hó yɛ", "I'm fine"],
    ["na", "and, but"],
    ["õṣɔ", "also, too"],
    ["Ofíe tẹ sɛ̀n?", "How is everything at home?"],
    ["Ofíe dɛɛ bokɔɔ", "Everything is fine at home"],
    ["ofíe", "home, house"],
    ["dɛɛ", "to be in a state of"],
    ["bokɔɔ", "soft; fine"],
    ["Medaase", "Thank you"],
  ].map(([term, gloss]) => ({ term, gloss }));
  const shuffled = (arr) => [...arr]; // answer order in DOM equals authored order for UAT
  return {
    lessonAnswers(lIdx) {
      const rotated = words.slice(lIdx).concat(words.slice(0, lIdx));
      const n = Math.min(8, 13 + lIdx);
      return Array.from({ length: n }, (_, i) => {
        const w = rotated[i];
        return i % 2 === 0 ? w.term : w.gloss;
      });
    },
    checkpointAnswers() {
      return Array.from({ length: 6 }, (_, i) => {
        const w = words[i];
        return i % 2 === 0 ? w.term : w.gloss;
      });
    },
    clickText(t) {
      const b = [...document.querySelectorAll("button")].find(
        (x) => (x.textContent || "").trim() === t
      );
      if (!b) return "missing";
      b.click();
      return "ok";
    },
  };
})();

