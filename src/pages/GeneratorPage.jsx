import React, { Children, useState } from "react";

const GeneratorPage = () => {
  const [idea, setIdea] = useState("");
  const [sitemap, setSitemap] = useState([]);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);

    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
          "HTTP-Referer": "http://localhost:5173/",
          "X-Title": "AI-Sitemap-Generator",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "anthropic/claude-3-haiku:beta",
          messages: [
            {
              role: "user",
              content: `Generate a structured sitemap in clean JSON format for: ${idea}.
              Only return raw JSON without any explanation or code block. No markdown. Just plain JSON.
              Example:
              [
                "Home",
                "Features",
                {"Dashboard": ["Profile", "Settings"]}
              ]`,
            },
          ],
        }),
      });

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content || "";

      const parsed = JSON.parse(text);
      setSitemap(parsed);
    } catch (err) {
      alert("Couldn't parse AI response", err);
      setSitemap([]);
    }

    setLoading(false);
    setIdea("");
  };

  const renderTree = (node, depth = 0) => {
    if (typeof node === "string") {
      return (
        <div
          style={{ paddingLeft: depth * 16 }}
          className="flex items-center gap-2"
        >
          <span>📄</span>
          <span>{node}</span>
        </div>
      );
    }

    return Object.entries(node).map(([folder, children], i) => (
      <div key={i} style={{ paddingLeft: depth * 16 }}>
        <div className="flex items-center gap-2 my-1">
          <span>📁</span>
          <span className="font-semibold">{folder}</span>
        </div>
        <div className="ml-4">
          {children.map((child, index) => (
            <div key={index}>{renderTree(child, depth + 1)}</div>
          ))}
        </div>
      </div>
    ));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#15162c] to-[#0f0c29] text-white text-center p-6">
      <h2 className="text-3xl font-bold mb-4">🧠Describe your App</h2>
      <textarea
        placeholder="E.g. A travel booking website with user dashboard"
        value={idea}
        onChange={(e) => setIdea(e.target.value)}
        className="w-full max-w-2xl p-4 bg-white/10 border border-white/20 rounded mb-4"
      />
      <div>
        <button
          className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-full"
          onClick={generate}
          disabled={loading}
        >
          {loading ? "Generating..." : "Generate Sitemap"}
        </button>
      </div>
      <div className="mt-10 max-w-2xl mx-auto flex flex-col items-center">
        <h3 className="">📦Generated Sitemap</h3>

        <ul className="list-disc list-inside text-white/90">
          {sitemap.map((node, i) => (
            <div key={i}>{renderTree(node)}</div>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default GeneratorPage;
