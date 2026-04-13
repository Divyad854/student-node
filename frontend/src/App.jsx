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

  // AUTH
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

  // STUDENTS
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

    setStudents(students.filter((s) => s.id !== id));
  };

  // LOGIN UI
  if (!token) {
    return (
      <div style={styles.center}>
        <div style={styles.card}>
          <h2>{page === "login" ? "Login" : "Register"}</h2>

          {msg && <p style={{ color: "red" }}>{msg}</p>}

          {page === "register" && (
            <input placeholder="Name"
              onChange={e => setForm({ ...form, name: e.target.value })}
              style={styles.input}
            />
          )}

          <input placeholder="Email"
            onChange={e => setForm({ ...form, email: e.target.value })}
            style={styles.input}
          />

          <input type="password" placeholder="Password"
            onChange={e => setForm({ ...form, password: e.target.value })}
            style={styles.input}
          />

          {page === "register" && (
            <input type="password" placeholder="Confirm Password"
              onChange={e => setForm({ ...form, confirm: e.target.value })}
              style={styles.input}
            />
          )}

          <button onClick={handleAuth} style={styles.btn}>
            {page === "login" ? "Login" : "Register"}
          </button>

          <p>
            {page === "login" ? "No account?" : "Have account?"}
            <span
              style={{ color: "blue", cursor: "pointer" }}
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

  // DASHBOARD
  return (
    <div style={styles.container}>
      <h2>🎓 Student Manager</h2>

      <p>User: {token}</p>

      <button onClick={addStudent} style={styles.btn}>
        Add Student
      </button>

      <button onClick={logout} style={{ ...styles.btn, background: "gray" }}>
        Logout
      </button>

      <h3>Total Students: {students.length}</h3>

      {students.map((s) => (
        <div key={s._id} style={styles.row}>
          {s.name}
          <button onClick={() => deleteStudent(s._id)}>❌</button>
        </div>
      ))}
    </div>
  );
}

const styles = {
  center: { height: "100vh", display: "flex", justifyContent: "center", alignItems: "center" },
  card: { padding: 30, border: "1px solid #ccc", borderRadius: 10, width: 300 },
  input: { width: "100%", padding: 10, marginBottom: 10 },
  btn: { padding: 10, margin: 5, cursor: "pointer" },
  container: { padding: 20 },
  row: { display: "flex", justifyContent: "space-between", padding: 10, borderBottom: "1px solid #ccc" },
};

export default App;