import type { Trip, ItemsResponse, NewTrip } from "../types/types.js";

const BASE_URL = "https://books-api.y55.ir";
const url = new URL("/api/trips", BASE_URL);

const tripForm = document.querySelector<HTMLFormElement>("#tripForm");
const tripTitleForm = document.querySelector<HTMLInputElement>("#titleTrip");
const tripPriceForm = document.querySelector<HTMLInputElement>("#priceTrip");
const tripAddBtn = document.querySelector<HTMLInputElement>("#tripSubmitBtn");
const tripList = document.querySelector("#trip-list");

let editingId: string | null = null;
let trips: Trip[] = [];

async function getTrips(): Promise<ItemsResponse<Trip>> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const result: ItemsResponse<Trip> = await response.json();
  trips = result.items;
  return result;
}

export async function renderTrips(): Promise<void> {
  if (!tripList) return;
  try {
    tripList.textContent = "Loading...";
    const result = await getTrips();
    tripList.textContent = "";
    if (result.items.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "No Trips Found";
      tripList.append(empty);
      return;
    }

    result.items.forEach((trip) => {
      const card = document.createElement("div");

      const tripName = document.createElement("h3");
      tripName.textContent = trip.title;

      const tripPrice = document.createElement("p");
      tripPrice.textContent = `Price: ${trip.price}`;

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => editTrip(trip.id));

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", async function () {
        if (!confirm("Are you sure?")) return;
        try {
          await deleteTrip(trip.id);
          await renderTrips();
        } catch (error) {
          alert("Failed to delete trip");
        }
      });

      card.append(tripName, tripPrice, editBtn, deleteBtn);
      tripList.append(card);
    });
  } catch (error) {
    if (tripList) {
      tripList.textContent = "Error loading trips";
    }
  }
}

async function addTrip(data: NewTrip): Promise<ItemsResponse<Trip>> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to add trip");
  }
  const result: ItemsResponse<Trip> = await response.json();
  return result;
}

tripForm?.addEventListener("submit", async function (event) {
  event.preventDefault();
  if (!tripTitleForm || !tripPriceForm || !tripAddBtn) return;
  const title = tripTitleForm.value;
  const price: number = Number(tripPriceForm.value);

  if (tripTitleForm.value === "" || isNaN(price) || price <= 0) {
    alert("pls enter valid name or price");
    return;
  }
tripAddBtn.disabled = true;
  try {
    if (editingId === null) {
      await addTrip({ title, price });
    } else {
      await updateTrip(editingId, { title, price });
      editingId = null;
      tripAddBtn.textContent = "Add";
      cancelEditBtn?.remove();
      cancelEditBtn = null;
    }
    renderTrips();
    tripForm.reset();
  } catch (error) {
    alert("Failed to save trip");
  } finally {
    tripAddBtn.disabled = false;
  }
});

async function updateTrip(
  id: string,
  data: NewTrip,
): Promise<ItemsResponse<Trip>> {
  const response = await fetch(`${url}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to update trip");
  }
  const result: ItemsResponse<Trip> = await response.json();
  return result;
}

async function deleteTrip(id: string): Promise<ItemsResponse<Trip>> {
  const response = await fetch(`${url}/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete trip");
  }
  const result: ItemsResponse<Trip> = await response.json();
  return result;
}

let cancelEditBtn: HTMLButtonElement | null = null;
function cancelEdit() {
  tripForm?.reset();
  if (!tripAddBtn || !cancelEditBtn) return;
  tripAddBtn.textContent = "Add";
  editingId = null;
  cancelEditBtn.remove();
  cancelEditBtn = null;
}

async function editTrip(id: string) {
  editingId = id;
  const trip = trips.find((trip) => trip.id === id);
  if (!trip) return;
  if (!tripTitleForm || !tripPriceForm || !tripAddBtn) return;
  tripTitleForm.value = trip.title;
  tripPriceForm.value = String(trip.price);
  tripAddBtn.textContent = "Edit";
  cancelEditBtn = document.createElement("button");
  cancelEditBtn.textContent = "cancel edit";
  cancelEditBtn.type = "button";
  tripForm?.append(cancelEditBtn);
  cancelEditBtn.addEventListener("click", function () {
    cancelEdit();
  });
}
