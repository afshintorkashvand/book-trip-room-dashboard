import type { Book, ItemsResponse, NewBook } from "../types/types.js";

const BASE_URL = "https://books-api.y55.ir";
const url = new URL("/api/books", BASE_URL);

const modal = document.getElementById("divModal");
const form = document.querySelector<HTMLFormElement>("#form");
const cancelBtn = document.getElementById("cancelBtn");
const openModalBtn = document.getElementById("openModal");
const title = document.getElementById("title")
const category = document.getElementById("category")

let editingId: string | null = null;
openModalBtn?.addEventListener("click", function(){
    openModal()
})
cancelBtn?.addEventListener("click", function(){
    closeModal()
})

function openModal() {
  if (!modal) return;
  modal.hidden = false
  if (!form) return;
  form.reset()
}

function closeModal() {
  if (!modal) return;
  modal.hidden = true;
}


form?.addEventListener("submit",function(event){
    event.preventDefault()
    if(editingId === null){}
})


let books: Book[] = [];
export async function getBooks(): Promise<ItemsResponse<Book>> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Bad Request");
  const result: ItemsResponse<Book> = (await response.json());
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
      //   editBtn.addEventListener("click", () => {
      //   editBook(book.id);
      // });

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      //   deleteBtn.addEventListener("click", () => {
      //   deleteBook(book.id);
      // });

      card.append(bookName, bookCategory, editBtn, deleteBtn);
      bookList.append(card);
    });
  } catch (error) {
    if (bookList) {
      bookList.textContent = "Error loading books";
    }
  }
}

export async function addBook(data: NewBook): Promise<ItemsResponse<Book>> {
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

export async function updateBook(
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
