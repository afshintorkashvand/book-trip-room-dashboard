import type { Book, ItemsResponse } from "../types/types.js";

const BASE_URL = "https://books-api.y55.ir";
const url = new URL("/api/books", BASE_URL);

let books: Book[] = [];
async function getBooks(): Promise<ItemsResponse<Book>> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Bad Request");
  const result = (await response.json()) as ItemsResponse<Book>;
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
