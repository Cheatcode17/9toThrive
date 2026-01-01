import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import { useState } from "react";

const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!name || !email || !msg) return;
    setLoading(true);
    try {
      // simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      // save to localStorage
      const contacts = JSON.parse(localStorage.getItem("contacts_v1") || "[]");
      contacts.push({ name, email, msg, date: new Date().toISOString() });
      localStorage.setItem("contacts_v1", JSON.stringify(contacts));
      setMessage("Message sent successfully (mock)");
      setName("");
      setEmail("");
      setMsg("");
    } catch (err) {
      setMessage("Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Contact — 9 to Thrive</title>
        <meta name="description" content="Contact 9 to Thrive." />
      </Helmet>

      <Layout>
        <main className="min-h-screen">
          <section className="container py-24 max-w-lg">
            <h1 className="text-3xl font-heading font-bold mb-6">Contact</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm mb-1">Name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="input w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm mb-1">Email</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm mb-1">Message</label>
                <textarea required value={msg} onChange={(e) => setMsg(e.target.value)} className="input w-full h-32 border rounded px-3 py-2" />
              </div>
              <button disabled={loading} className="btn-gold px-4 py-2 rounded">{loading ? "Sending..." : "Send"}</button>
            </form>
            {message && <div className="mt-4 p-2 rounded text-sm bg-amber-50 text-amber-800">{message}</div>}
          </section>
        </main>
      </Layout>
    </>
  );
};

export default Contact;
