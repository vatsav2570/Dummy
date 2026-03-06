// public/app.js
(() => {
  const selector = document.getElementById("selector");
  const chat = document.getElementById("chat");

  const choiceButtons = Array.from(document.querySelectorAll(".choice-btn"));
  const kbBadgeHeader = document.getElementById("kbBadgeHeader");
  const kbBadgeFoot = document.getElementById("kbBadgeFoot");

  const topKInput = document.getElementById("topK");
  const questionEl = document.getElementById("question");
  const askBtn = document.getElementById("askBtn");

  const output = document.getElementById("output");
  const answerEl = document.getElementById("answer");
  const sourcesEl = document.getElementById("sources");

  let selectedKB = null;

  // Step 1 → Step 2: Choose KB
  choiceButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      selectedKB = btn.dataset.kb; // 'policies' or 'manuals'
      // Hide selector, show chat
      selector.style.display = "none";
      chat.style.display = "block";
      // Update KB badges
      kbBadgeHeader.textContent = selectedKB;
      kbBadgeFoot.textContent = `Using KB: ${selectedKB}`;
      // Focus the textarea
      questionEl.focus();
    });
  });

  // Ask a question
  async function askQuestion() {
    const query = questionEl.value.trim();
    const k = parseInt(topKInput.value || "6", 10);

    if (!selectedKB) {
      alert("Please choose a category first.");
      return;
    }
    if (!query) {
      alert("Please enter a question.");
      return;
    }

    askBtn.disabled = true;
    askBtn.textContent = "Thinking…";
    output.style.display = "none";
    answerEl.textContent = "";
    sourcesEl.innerHTML = "";
    kbBadgeFoot.textContent = `Using KB: ${selectedKB}`;

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, k, kb: selectedKB })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.detail || err?.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      output.style.display = "block";
      answerEl.textContent = data.answer || "(no answer)";
      kbBadgeFoot.textContent = `Using KB: ${data.kb}`;

      const srcs = data.sources || [];
      if (srcs.length) {
        const frag = document.createDocumentFragment();
        srcs.forEach((s, idx) => {
          const chip = document.createElement("div");
          chip.className = "chip";
          const meta = s.metadata || {};
          const title = meta.title || meta.doc_title || meta.file || meta.source || `Chunk ${idx + 1}`;
          const page = meta.page || meta.page_number || meta.pg || null;
          let label = title;
          if (page) label += ` · p.${page}`;
          chip.title = (s.preview || "").slice(0, 300);
          chip.textContent = label;
          frag.appendChild(chip);
        });
        sourcesEl.innerHTML = "";
        sourcesEl.appendChild(frag);
      } else {
        sourcesEl.innerHTML = `<span class="muted">No sources returned.</span>`;
      }
    } catch (e) {
      output.style.display = "block";
      answerEl.textContent = `Error: ${e.message}`;
      sourcesEl.innerHTML = "";
    } finally {
      askBtn.disabled = false;
      askBtn.textContent = "Ask";
    }
  }

  askBtn.addEventListener("click", askQuestion);
  questionEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      askQuestion();
    }
  });
})();