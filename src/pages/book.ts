import type { Book, ItemsResponse, NewBook } from "../types/types.js";

const BASE_URL = "https://books-api.y55.ir";
const url = new URL("/api/books", BASE_URL);

const bookForm = document.querySelector<HTMLFormElement>("#bookForm");
const bookTitleForm = document.querySelector<HTMLInputElement>("#titleBook");
const bookCategoryForm =
  document.querySelector<HTMLInputElement>("#categoryBook");
const bookAddBtn = document.querySelector<HTMLInputElement>("#bookSubmitBtn");

let editingId: string | null = null;

let books: Book[] = [];

async function getBooks(): Promise<ItemsResponse<Book>> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Bad Request");
  const result: ItemsResponse<Book> = await response.json();
  books = result.items;
  return result;
}

export async function renderBooks(): Promise<void> {
  const bookList = document.querySelector("#book-list");
  if (!bookList) return;

  try {
    bookList.textContent = "Loading...";
    const result = await getBooks();
    bookList.textContent = "";
    if (result.items.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "No Books Found";
      bookList.append(empty);
      return;
    }

    result.items.forEach((book) => {
      const card = document.createElement("div");

      const bookName = document.createElement("h3");
      bookName.textContent = book.title;

      const bookCategory = document.createElement("p");
      bookCategory.textContent = book.category;

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        editBook(book.id);
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", async function () {
        if (!confirm("Are you sure?")) return;
        try {
          await deleteBook(book.id);
          await renderBooks();
        } catch (e) {
          alert("Failed to delete book");
        }
      });

      card.append(bookName, bookCategory, editBtn, deleteBtn);
      bookList.append(card);
    });
  } catch (error) {
    if (bookList) {
      bookList.textContent = "Error loading books";
    }
  }
}

async function addBook(data: NewBook): Promise<ItemsResponse<Book>> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to add book");
  }
  const result: ItemsResponse<Book> = await response.json();
  return result;
}

async function updateBook(
  id: string,
  data: NewBook,
): Promise<ItemsResponse<Book>> {
  const response = await fetch(`${url}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to update book");
  }
  const result: ItemsResponse<Book> = await response.json();
  return result;
}

bookForm?.addEventListener("submit", async function (event) {
  event.preventDefault();

  if (!bookTitleForm || !bookCategoryForm || !bookAddBtn) return;

  if (bookTitleForm.value === "" || bookCategoryForm.value === "") {
    alert("pls enter name or category");
    return;
  }

  const title = bookTitleForm.value;
  const category = bookCategoryForm.value;
  bookAddBtn.disabled = true;
  try {
    if (editingId === null) {
      await addBook({ title, category });
    } else {
      await updateBook(editingId, { title, category });
      editingId = null;
      bookAddBtn.textContent = "Add";
      cancelEditBtn?.remove();
      cancelEditBtn = null;
    }

    renderBooks();
    bookForm.reset();
  } catch (error) {
    alert("Failed to save book");
  } finally {
    bookAddBtn.disabled = false;
  }
});

async function deleteBook(id: string): Promise<ItemsResponse<Book>> {
  const response = await fetch(`${url}/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete book");
  }
  const result: ItemsResponse<Book> = await response.json();
  return result;
}

let cancelEditBtn: HTMLButtonElement | null = null;
function cancelEdit() {
  bookForm?.reset();
  if (!bookAddBtn || !cancelEditBtn) return;
  bookAddBtn.textContent = "Add";
  editingId = null;
  cancelEditBtn.remove();
  cancelEditBtn = null;
}

async function editBook(id: string) {
  editingId = id;
  const book = books.find((book) => book.id === id);
  if (!book) return;
  if (!bookTitleForm || !bookCategoryForm || !bookAddBtn) return;
  bookTitleForm.value = book.title;
  bookCategoryForm.value = book.category;
  bookAddBtn.textContent = "Edit";
  cancelEditBtn = document.createElement("button");
  cancelEditBtn.textContent = "cancel edit";
  cancelEditBtn.type = "button";
  bookForm?.append(cancelEditBtn);
  cancelEditBtn.addEventListener("click", function () {
    cancelEdit();
  });
}
