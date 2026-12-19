import type { Book, ItemsResponse } from "../types/types.js";

const BASE_URL = "https://books-api.y55.ir";
const url = new URL("/api/books",BASE_URL);

let books:Book[] = []
async function getBooks(): Promise<ItemsResponse<Book>> {
    const response = await fetch(url)
    if(!response.ok) throw new Error("Bad Request") 
        const result = await response.json() as ItemsResponse<Book>;
        books = result.items;
        return result
}
