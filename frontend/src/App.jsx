import { useState, useEffect } from "react";

const API = "http://localhost:5000";

function App() {
  const [page, setPage] = useState("login");
  const [token, setToken] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: ""
  });
  const [students, setStudents] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("token");
    if (saved) setToken(saved);
  }, []);

  useEffect(() => {
    if (token) fetchStudents();
  }, [token]);

  const showMsg = (m) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 2500);
  };

  const handleAuth = async () => {
    const url = page === "login" ? "/login" : "/register";

    const r = await fetch(API + url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await r.json();

    if (data.error) return showMsg(data.error);

    if (page === "login") {
      localStorage.setItem("token", data.token);
      setToken(data.token);
    } else {
      showMsg("Registered! Please login.");
      setPage("login");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setStudents([]);
  };

  const fetchStudents = async () => {
    const r = await fetch(`${API}/students`, {
      headers: { Authorization: token },
    });
    const data = await r.json();
    setStudents(data);
  };

  const addStudent = async () => {
    const name = prompt("Enter student name");
    if (!name) return;

    const r = await fetch(`${API}/students`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ name }),
    });

    const s = await r.json();
    setStudents([...students, s]);
  };

  const deleteStudent = async (id) => {
    await fetch(`${API}/students/${id}`, {
      method: "DELETE",
      headers: { Authorization: token },
    });

    setStudents(students.filter((s) => s._id !== id));
  };

  // ---------------- LOGIN ----------------
  if (!token) {
    return (
      <div style={styles.bg}>
        <div style={styles.card}>
          <h2 style={styles.title}>
            {page === "login" ? "Welcome Back" : "Create Account"}
          </h2>

          {msg && <div style={styles.msg}>{msg}</div>}

          {page === "register" && (
            <input
              placeholder="Full Name"
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              style={styles.input}
            />
          )}

          <input
            placeholder="Email"
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            style={styles.input}
          />

          <input
            type="password"
            placeholder="Password"
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            style={styles.input}
          />

          {page === "register" && (
            <input
              type="password"
              placeholder="Confirm Password"
              onChange={(e) =>
                setForm({ ...form, confirm: e.target.value })
              }
              style={styles.input}
            />
          )}

          <button onClick={handleAuth} style={styles.btn}>
            {page === "login" ? "Login" : "Register"}
          </button>

          <p style={styles.switch}>
            {page === "login" ? "No account?" : "Already have account?"}
            <span
              style={styles.link}
              onClick={() =>
                setPage(page === "login" ? "register" : "login")
              }
            >
              {page === "login" ? " Register" : " Login"}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // ---------------- DASHBOARD ----------------
  return (
    <div style={styles.app}>
      <div style={styles.nav}>
        <h2 style={{ margin: 0 }}>🎓 Student Manager</h2>
        <div>
          <span style={{ marginRight: 15 }}>{token}</span>
          <button onClick={logout} style={styles.logout}>Logout</button>
        </div>
      </div>

      <div style={styles.main}>
        <div style={styles.top}>
          <h3>Total Students: {students.length}</h3>
          <button onClick={addStudent} style={styles.add}>
            + Add Student
          </button>
        </div>

        <div style={styles.cardTable}>
          {students.length === 0 ? (
            <p style={{ textAlign: "center" }}>No students yet</p>
          ) : (
            students.map((s) => (
              <div key={s._id} style={styles.row}>
                <span>{s.name}</span>
                <button onClick={() => deleteStudent(s._id)} style={styles.del}>
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------- STYLES ----------------
const styles = {
  bg: {
    height: "100vh",
    background: "#e5e7eb",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  card: {
    background: "#ffffff",
    padding: 30,
    borderRadius: 12,
    width: 340,
    boxShadow: "0 8px 25px rgba(0,0,0,0.15)"
  },
  title: { textAlign: "center", marginBottom: 20 },
  input: {
    width: "100%",
    padding: 12,
    marginBottom: 12,
    borderRadius: 8,
    border: "1px solid #ccc"
  },
  btn: {
    width: "100%",
    padding: 12,
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontWeight: "bold"
  },
  msg: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
    textAlign: "center"
  },
  switch: { textAlign: "center", marginTop: 10 },
  link: { color: "#2563eb", cursor: "pointer", marginLeft: 5 },

  app: { minHeight: "100vh", background: "#f3f4f6" },
  nav: {
    background: "#1f2937",
    color: "#fff",
    padding: 15,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  logout: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: 6
  },
  main: { padding: 20 },
  top: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 20
  },
  add: {
    background: "#22c55e",
    color: "#fff",
    border: "none",
    padding: "8px 14px",
    borderRadius: 6
  },
  cardTable: {
    background: "#fff",
    borderRadius: 10,
    padding: 10,
    boxShadow: "0 5px 15px rgba(0,0,0,0.1)"
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    padding: 12,
    borderBottom: "1px solid #eee"
  },
  del: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    padding: "4px 10px",
    borderRadius: 5
  }
};

export default App;