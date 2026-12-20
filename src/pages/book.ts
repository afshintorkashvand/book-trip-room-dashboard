import type { Book, ItemsResponse, NewBook } from "../types/types.js";

const BASE_URL = "https://books-api.y55.ir";
const url = new URL("/api/books", BASE_URL);

const bookForm = document.querySelector<HTMLFormElement>("#bookForm")
const bookTitleForm = document.querySelector<HTMLInputElement>("#titleBook")
const bookCategoryForm = document.querySelector<HTMLInputElement>("#categoryBook")
const bookAddBtn = document.getElementById("bookSubmitBtn")

let editingId: string | null = null;

let books: Book[] = [];

export async function getBooks(): Promise<ItemsResponse<Book>> {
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

bookForm?.addEventListener("submit", async function (event) {
  event.preventDefault()
  if (!bookTitleForm || !bookCategoryForm) return
  if (bookTitleForm.value === "" || bookCategoryForm.value === "") {
    alert("pls enter name or category")
    return
  }
  const title = bookTitleForm.value
  const category = bookCategoryForm.value

  try {
    await addBook({ title, category });
    renderBooks();
    bookForm.reset();
  } catch (error) {
    alert("Failed to add book");
  }
})
