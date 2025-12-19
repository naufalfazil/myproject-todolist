const inputList = document.getElementById('input-list') as HTMLInputElement;
const btnTambah = document.getElementById('btn-tambah') as HTMLButtonElement;
const btnHapus = document.getElementById('btn-hapus') as HTMLButtonElement;
const btnClearCompleted = document.getElementById('btn-clear-completed') as HTMLButtonElement;
const tabButtons = document.querySelectorAll('.tab-button') as NodeListOf<HTMLButtonElement>;
const activeList = document.getElementById('active-list') as HTMLOListElement;
const completedList = document.getElementById('completed-list') as HTMLOListElement;
const todoSections = document.querySelectorAll('.todo-section') as NodeListOf<HTMLDivElement>;

interface TodoItem {
  id: number;
  text: string;     
  done: boolean;    
  createdAt: Date;
  completedAt?: Date;
}

let todoItems: TodoItem[] = loadData();
let currentTab: string = 'active';

// Event Listeners
btnTambah.addEventListener("click", () => {
  addTodoItem();
});

inputList.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addTodoItem();
  }
});

btnHapus.addEventListener("click", () => {
  if (todoItems.length === 0) {
    alert("Tidak ada items untuk dihapus!");
    return;
  }

  if (confirm("Yakin hapus seluruh items?")) {
    todoItems = [];
    saveData();
    renderLists();
  }
});

btnClearCompleted.addEventListener("click", () => {
  const completedItems = todoItems.filter(item => item.done);
  
  if (completedItems.length === 0) {
    alert("Tidak ada completed items untuk dihapus!");
    return;
  }
  
  if (confirm(`Yakin hapus ${completedItems.length} completed items?`)) {
    todoItems = todoItems.filter(item => !item.done);
    saveData();
    renderLists();
  }
});

tabButtons.forEach(button => {
  button.addEventListener('click', () => {
    const tab = button.getAttribute('data-tab');
    if (tab) {
      switchTab(tab);
    }
  });
});

// Functions
function addTodoItem(): void {
  const text = inputList.value.trim();

  if (text === "") {
    alert("Input tidak boleh kosong!");
    return;
  }

  const newItem: TodoItem = {
    id: Date.now(),
    text: text,
    done: false,
    createdAt: new Date()
  };

  todoItems.push(newItem);
  saveData();
  renderLists();
  inputList.value = "";
  inputList.focus();
}

function renderLists(): void {
  activeList.innerHTML = "";
  completedList.innerHTML = "";

  const activeItems = todoItems.filter(item => !item.done);
  const completedItems = todoItems.filter(item => item.done);

  // Render active items
  if (activeItems.length === 0) {
    activeList.innerHTML = '<li class="empty-message">Tidak ada active tasks</li>';
  } else {
    activeItems.forEach(item => {
      const li = createListItem(item);
      activeList.appendChild(li);
    });
  }

  // Render completed items
  if (completedItems.length === 0) {
    completedList.innerHTML = '<li class="empty-message">Tidak ada completed tasks</li>';
  } else {
    completedItems.forEach(item => {
      const li = createListItem(item);
      completedList.appendChild(li);
    });
  }

  // Update tab counters
  updateTabCounters(activeItems.length, completedItems.length);
}

function createListItem(item: TodoItem): HTMLLIElement {
  const li = document.createElement("li");
  li.setAttribute('data-id', item.id.toString());
  
  const formattedDate = formatDate(item.createdAt);
  const completedDate = item.completedAt ? formatDate(item.completedAt) : '';

  li.innerHTML = `  
    <div class="task-content">
      <input type="checkbox" class="check" ${item.done ? "checked" : ""}>
      <div class="task-details">
        <span class="text ${item.done ? 'completed' : ''}">${item.text}</span>
        <span class="task-date">Dibuat: ${formattedDate}</span>
        ${item.done ? `<span class="task-date completed-date">Selesai: ${completedDate}</span>` : ''}
      </div>
    </div>
    <div class="task-actions">
      <button class="edit" ${item.done ? 'disabled' : ''}>Edit</button>
      <button class="delete">Hapus</button>
    </div>
  `;

  // Checkbox event
  li.querySelector(".check")?.addEventListener("change", (e) => {
    const checkbox = e.target as HTMLInputElement;
    const itemId = parseInt(li.getAttribute('data-id') || '0');
    const todoItem = todoItems.find(item => item.id === itemId);
    
    if (todoItem) {
      todoItem.done = checkbox.checked;
      todoItem.completedAt = checkbox.checked ? new Date() : undefined;
      saveData();
      renderLists();
    }
  });

  // Delete button event
  li.querySelector(".delete")?.addEventListener("click", () => {
    const itemId = parseInt(li.getAttribute('data-id') || '0');
    todoItems = todoItems.filter(item => item.id !== itemId);
    saveData();
    renderLists();
  });

  // Edit button event
  li.querySelector(".edit")?.addEventListener("click", () => {
    if (!item.done) {
      aktifkanModeEdit(li, item.id);
    }
  });

  return li;
}

function aktifkanModeEdit(li: HTMLLIElement, itemId: number): void {
  const todoItem = todoItems.find(item => item.id === itemId);
  if (!todoItem) return;

  const oldValue = todoItem.text;

  li.innerHTML = `
    <div class="edit-mode">
      <input type="text" class="edit-input" value="${oldValue}">
      <div class="edit-actions">
        <button class="save">Simpan</button>
        <button class="cancel">Batal</button>
      </div>
    </div>
  `;

  const editInput = li.querySelector(".edit-input") as HTMLInputElement;
  editInput.focus();
  editInput.select();

  li.querySelector(".save")?.addEventListener("click", () => {
    const newText = editInput.value.trim();

    if (newText === "") {
      alert("List tidak boleh kosong!");
    } else {
      todoItem.text = newText;
      saveData();
      renderLists();
    }
  });

  li.querySelector(".cancel")?.addEventListener("click", () => {
    renderLists();
  });
}

function switchTab(tabName: string): void {
  // Update active tab button
  tabButtons.forEach(button => {
    if (button.getAttribute('data-tab') === tabName) {
      button.classList.add('active');
    } else {
      button.classList.remove('active');
    }
  });

  // Show active section
  todoSections.forEach(section => {
    if (section.id === `${tabName}-section`) {
      section.classList.add('active');
    } else {
      section.classList.remove('active');
    }
  });

  currentTab = tabName;
}

function updateTabCounters(activeCount: number, completedCount: number): void {
  const activeTab = document.querySelector('.tab-button[data-tab="active"]') as HTMLButtonElement;
  const completedTab = document.querySelector('.tab-button[data-tab="completed"]') as HTMLButtonElement;
  
  if (activeTab) {
    activeTab.textContent = `Active (${activeCount})`;
  }
  
  if (completedTab) {
    completedTab.textContent = `Completed (${completedCount})`;
  }
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

function saveData(): void {
  localStorage.setItem("todoItems", JSON.stringify(todoItems));
}

function loadData(): TodoItem[] {
  const data = localStorage.getItem("todoItems");
  if (data) {
    const parsed = JSON.parse(data);
    // Convert date strings back to Date objects
    return parsed.map((item: any) => ({
      ...item,
      createdAt: new Date(item.createdAt),
      completedAt: item.completedAt ? new Date(item.completedAt) : undefined
    }));
  }
  return [];
}

// Initial render
renderLists();