const inputList = document.getElementById('input-list') as HTMLInputElement;
const btnTambah = document.getElementById('btn-tambah') as HTMLButtonElement;
const btnHapus = document.getElementById('btn-hapus') as HTMLButtonElement;
const listContainer = document.getElementById('todo-list') as HTMLOListElement;

interface TodoItem {
  text: string;     
  done: boolean;  
}


let todoItems: TodoItem[] = loadData();
renderList();

btnTambah.addEventListener("click", () => {
  const text = inputList.value.trim();

  if (text === "") {
    
    alert("Input tidak boleh kosong!");
  } else {
    todoItems.unshift({ text: text, done: false });
    saveData();
    renderList();
    inputList.value = "";
  }
});

btnHapus.addEventListener("click", () => {

  if (todoItems.length === 0) {
    alert("Tidak ada items untuk dihapus!");
    return;
  }
  todoItems = [];
  saveData();
  renderList();
  alert("Yakin hapus seluruh items!");
});

function renderList() {
  listContainer.innerHTML = "";

  todoItems.forEach((item, index) => {
    const li = document.createElement("li");

  
    let dekorasi;
      if (item.done === true) {
        dekorasi = "line-through";
      } else {
        dekorasi = "none";
      }

    li.innerHTML = `  
  <input type="checkbox" class="check" ${item.done ? "checked" : ""}>
  <span class="text" style="text-decoration:${dekorasi};">
    ${item.text}
  </span>
  <div class="button-container">
    <button class="edit">Edit</button>
    <button class="delete">Hapus</button>
  </div>
`;

    li.querySelector(".check")?.addEventListener("change", () => {
      if (item.done === true) {
        item.done = false;
      } else {
        item.done = true;
      }
      saveData();
      renderList();
    });

    li.querySelector(".delete")?.addEventListener("click", () => {
      todoItems.splice(index, 1);
      saveData();
      renderList();
    });


    li.querySelector(".edit")?.addEventListener("click", () => {
      aktifkanModeEdit(li, index);
    });

    listContainer.appendChild(li);
  });
}

function aktifkanModeEdit(li: HTMLLIElement, index: number) {
  const oldValue = todoItems[index].text;

  li.innerHTML = `
    <input type="text" class="edit-input" value="${oldValue}">
    <button class="save">Simpan</button>
    <button class="cancel">Batal</button>
  `;

  const editInput = li.querySelector(".edit-input") as HTMLInputElement;

  li.querySelector(".save")?.addEventListener("click", () => {
    const newText = editInput.value.trim();

    if (newText === "") {
      alert("List tidak boleh kosong!");
    } else {
      todoItems[index].text = newText;
      saveData();
      renderList();
    }
  });

  li.querySelector(".cancel")?.addEventListener("click", () => {
    renderList();
  });
}

function saveData() {
  localStorage.setItem("todoItems", JSON.stringify(todoItems));
}
                                                                                                                                                                      
function loadData(): TodoItem[] {
  const data = localStorage.getItem("todoItems");
  return data ? JSON.parse(data) : [];
}









































