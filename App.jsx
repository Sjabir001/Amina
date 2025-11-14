import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { saveWish, getWishes, likeWish } from "./services/wishes";

const CongratsBanner = () => (
  <div className="bg-pink-600 text-white text-center py-4 text-2xl font-bold animate-pulse rounded-xl mb-6 shadow-lg">
    Congratulations to Amina Dalhat Imam 💍✨
  </div>
);

export default function App() {
  const [wishes, setWishes] = useState([]);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [message, setMessage] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [showToast, setShowToast] = useState("");
  const fileRef = useRef(null);
  const weddingDate = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()+1); // countdown example

  useEffect(() => {
    getWishes().then(res => setWishes(res.data || []));
  }, []);

  useEffect(() => {
    if (!showToast) return;
    const t = setTimeout(() => setShowToast("") , 3500);
    return () => clearTimeout(t);
  }, [showToast]);

  function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return setPhotoDataUrl(null);
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoDataUrl(ev.target.result);
    reader.readAsDataURL(file);
  }

  async function addWish(e) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      setShowToast("Please add your name and a message.");
      return;
    }
    await saveWish({ name, relation, message, photoDataUrl });
    setShowToast("Wish sent — beautiful!");
    setName("");
    setRelation("");
    setMessage("");
    setPhotoDataUrl(null);
    if (fileRef.current) fileRef.current.value = null;
    const res = await getWishes();
    setWishes(res.data || []);
  }

  function exportCSV() {
    if (!wishes.length) { setShowToast("No wishes to export."); return; }
    const header = ["Name","Relation","Message","HasPhoto","CreatedAt","Likes"];
    const rows = wishes.map(w => [w.name, w.relation, `"${w.message.replace(/"/g, '""') }"`, w.photo ? "Yes" : "No", w.created_at, w.likes]);
    const csv = [header, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wedding_wishes.csv";
    a.click();
    URL.revokeObjectURL(url);
    setShowToast("CSV downloaded.");
  }

  const filtered = wishes
    .filter(w => {
      const q = query.toLowerCase();
      if (!q) return true;
      return (w.name + " " + (w.relation||"") + " " + w.message).toLowerCase().includes(q);
    })
    .sort((a,b) => sortBy === "newest" ? (new Date(b.created_at) - new Date(a.created_at)) : (new Date(a.created_at) - new Date(b.created_at)));

  const countdown = () => {
    const now = new Date();
    const diff = weddingDate - now;
    if(diff <= 0) return "The wedding is today! 🎉";
    const d = Math.floor(diff/(1000*60*60*24));
    const h = Math.floor((diff/(1000*60*60))%24);
    const m = Math.floor((diff/(1000*60))%60);
    const s = Math.floor((diff/1000)%60);
    return `${d}d ${h}h ${m}m ${s}s`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black text-slate-50 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Wedding Wishes Portal</h1>
            <p className="text-sm text-slate-300">Leave a heartfelt message for the happy couple — saves online.</p>
            <p className="mt-2 text-yellow-300 font-semibold">Countdown: {countdown()}</p>
          </div>
          <div className="space-x-2">
            <button onClick={exportCSV} className="px-3 py-2 rounded-lg bg-slate-700/60 hover:bg-slate-700">Export CSV</button>
          </div>
        </header>

        {showToast && <div className="bg-green-600 text-white p-3 rounded mb-3">{showToast}</div>}

        <main className="grid md:grid-cols-3 gap-6">
          <section className="md:col-span-1 bg-white/5 p-4 rounded-2xl shadow-lg">
            <motion.form initial={{opacity:0, y:8}} animate={{opacity:1, y:0}} onSubmit={addWish} className="space-y-3">
              <div>
                <label className="block text-sm text-slate-300">Your name*</label>
                <input value={name} onChange={e=>setName(e.target.value)} className="w-full mt-1 p-2 rounded-lg bg-black/30 placeholder:text-slate-400" placeholder="E.g. Fatima" />
              </div>
              <div>
                <label className="block text-sm text-slate-300">Relation (optional)</label>
                <input value={relation} onChange={e=>setRelation(e.target.value)} className="w-full mt-1 p-2 rounded-lg bg-black/30" placeholder="Friend / Cousin / Colleague" />
              </div>
              <div>
                <label className="block text-sm text-slate-300">Message*</label>
                <textarea value={message} onChange={e=>setMessage(e.target.value)} rows={4} className="w-full mt-1 p-2 rounded-lg bg-black/30" placeholder="Write your wish..." />
              </div>
              <div>
                <label className="block text-sm text-slate-300">Photo (optional)</label>
                <input ref={fileRef} onChange={handlePhotoUpload} type="file" accept="image/*" className="w-full mt-1 text-sm" />
                {photoDataUrl && <img src={photoDataUrl} alt="preview" className="mt-2 w-24 h-24 object-cover rounded-lg border" />}
              </div>
              <div className="flex items-center justify-between">
                <button type="submit" className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500">Send Wish</button>
                <small className="text-slate-400">All saved online — share the page to collect more wishes.</small>
              </div>
            </motion.form>
          </section>

          <section className="md:col-span-2 bg-white/3 p-4 rounded-2xl shadow-lg">
            {filtered.length === 0 && <p className="text-slate-400">No wishes yet — be the first to send one 💌</p>}
            {filtered.map(w => (
              <article key={w.id} className="flex gap-3 items-start bg-white/5 p-3 rounded-lg">
                <img src={w.photo || "https://via.placeholder.com/50"} alt="" className="w-12 h-12 object-cover rounded-full" />
                <div className="flex-1">
                  <h3 className="font-bold">{w.name} {w.relation && `(${w.relation})`}</h3>
                  <p>{w.message}</p>
                  <div className="flex items-center gap-2 mt-1 text-sm">
                    <button onClick={() => likeWish(w.id)} className="text-red-400">❤️ {w.likes}</button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </main>
        <audio src="https://www.bensound.com/bensound-music/bensound-love.mp3" autoPlay loop className="hidden" />
      </div>
    </div>
  );
}