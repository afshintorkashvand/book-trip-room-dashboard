import type { Trip, ItemsResponse, NewTrip } from "../types/types.js";

const BASE_URL = "https://books-api.y55.ir";
const url = new URL("/api/trips", BASE_URL);

const tripForm = document.querySelector<HTMLFormElement>("#tripForm");
const tripTitleForm = document.querySelector<HTMLInputElement>("#titleTrip");
const tripPriceForm = document.querySelector<HTMLInputElement>("#priceTrip");
const tripAddBtn = document.getElementById("tripSubmitBtn");

let editingId: string | null = null;
let trips: Trip[] = [];
let cancelEditBtn: HTMLButtonElement | null = null;