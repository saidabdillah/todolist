import { useEffect, useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import Swal from "sweetalert2";
import { Toast } from "./utils/toast";

const API_URL = `${import.meta.env.VITE_API_URL}/todos`;

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [error, setError] = useState("");

  // ================= FETCH TODOS =================
  const fetchTodos = async () => {
    try {
      const res = await axios.get(API_URL);
      setTodos(res.data);
    } catch (err) {
      console.log(err);
      Toast.fire({
        icon: "error",
        title: "Gagal mengambil data",
      });
    }
  };

  // ================= LOAD AWAL =================
  useEffect(() => {
    let mounted = true;

    if (mounted) {
      fetchTodos();
    }

    return () => {
      mounted = false;
    };
  }, []);

  // ================= TAMBAH =================
  const handleAdd = async (e) => {
    e.preventDefault();

    if (newTodo.length < 3) {
      Toast.fire({
        icon: "warning",
        title: "Todo minimal 3 karakter",
      });
      return;
    }

    try {
      await axios.post(API_URL, { text: newTodo });
      setNewTodo("");
      setError("");
      fetchTodos();

      Toast.fire({
        icon: "success",
        title: "Todo berhasil ditambahkan",
      });
    } catch (err) {
      console.log(err);
      Toast.fire({
        icon: "error",
        title: err.response?.data?.detail || "Gagal menambah todo",
      });
    }
  };

  // ================= EDIT =================
  const handleEdit = (todo) => {
    setEditId(todo.id);
    setEditText(todo.text);
  };

  const handleUpdate = async () => {
    if (editText.length < 3) {
      Toast.fire({
        icon: "warning",
        title: "Todo minimal 3 karakter",
      });
      return;
    }

    try {
      await axios.put(`${API_URL}/${editId}`, { text: editText });
      setEditId(null);
      setEditText("");
      fetchTodos();

      Toast.fire({
        icon: "success",
        title: "Todo berhasil diperbarui",
      });
    } catch (err) {
      console.log(err);
      Toast.fire({
        icon: "error",
        title: err.response?.data?.detail || "Gagal update todo",
      });
    }
  };

  // ================= HAPUS =================
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Yakin?",
      text: "Todo akan dihapus?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Tidak",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
    });

    if (!result.isConfirmed) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchTodos();

      Toast.fire({
        icon: "success",
        title: "Todo berhasil dihapus",
      });
    } catch (err) {
      console.log(err);
      Toast.fire({
        icon: "error",
        title: err.response?.data?.detail || "Gagal menghapus todo",
      });
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: "600px" }}>
      <h2 className="text-center fw-bold mb-4">Todo List</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* FORM TAMBAH */}
      <form onSubmit={handleAdd} className="d-flex mb-4">
        <input
          type="text"
          className="form-control me-2"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Tambah todo"
        />
        <button className="btn btn-primary">Tambah</button>
      </form>

      {/* LIST TODO */}
      {todos.map((todo) => (
        <div key={todo.id} className="card mb-2">
          <div className="card-body d-flex justify-content-between align-items-center">
            {editId === todo.id ? (
              <>
                <input
                  className="form-control me-2"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                />
                <div className="btn-group">
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={handleUpdate}
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditId(null)}
                  >
                    Batal
                  </button>
                </div>
              </>
            ) : (
              <>
                <span>{todo.text}</span>
                <div className="btn-group">
                  <button
                    className="btn btn-warning btn-sm"
                    onClick={() => handleEdit(todo)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(todo.id)}
                  >
                    Hapus
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default App;
