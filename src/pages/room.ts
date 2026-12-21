import type { Room, ItemsResponse, NewRoom } from "../types/types.js";

const BASE_URL = "https://books-api.y55.ir";
const url = new URL("/api/rooms", BASE_URL);

const roomForm = document.querySelector<HTMLFormElement>("#roomForm");
const roomTitleForm = document.querySelector<HTMLInputElement>("#titleRoom");
const roomCapacityForm =
  document.querySelector<HTMLInputElement>("#capacityRoom");
const roomAddBtn = document.querySelector<HTMLInputElement>("#roomSubmitBtn");
const roomList = document.querySelector("#room-list");

let editingId: string | null = null;
let rooms: Room[] = [];

async function getRooms(): Promise<ItemsResponse<Room>> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const result: ItemsResponse<Room> = await response.json();
  rooms = result.items;
  return result;
}

export async function renderRooms(): Promise<void> {
  if (!roomList) return;
  try {
    roomList.textContent = "Loading...";
    const result = await getRooms();
    roomList.textContent = "";
    if (result.items.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "No Rooms Found";
      roomList.append(empty);
      return;
    }

    result.items.forEach((room) => {
      const card = document.createElement("div");

      const roomName = document.createElement("h3");
      roomName.textContent = room.title;

      const roomCapacity = document.createElement("p");
      roomCapacity.textContent = `Capacity: ${room.capacity}`;

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => editRoom(room.id));

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", async function () {
        if (!confirm("Are you sure?")) return;
        try {
          await deleteRoom(room.id);
          await renderRooms();
        } catch (error) {
          alert("Failed to delete room");
        }
      });

      card.append(roomName, roomCapacity, editBtn, deleteBtn);
      roomList.append(card);
    });
  } catch (error) {
    if (roomList) {
      roomList.textContent = "Error loading rooms";
    }
  }
}

async function addRoom(data: NewRoom): Promise<ItemsResponse<Room>> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to add room");
  }
  const result: ItemsResponse<Room> = await response.json();
  return result;
}

async function updateRoom(
  id: string,
  data: NewRoom,
): Promise<ItemsResponse<Room>> {
  const response = await fetch(`${url}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error("Failed to update room");
  }
  const result: ItemsResponse<Room> = await response.json();
  return result;
}

async function deleteRoom(id: string): Promise<ItemsResponse<Room>> {
  const response = await fetch(`${url}/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete room");
  }
  const result: ItemsResponse<Room> = await response.json();
  return result;
}

roomForm?.addEventListener("submit", async function (event) {
  event.preventDefault();
  if (!roomTitleForm || !roomCapacityForm || !roomAddBtn) return;
  const title = roomTitleForm.value;
  const capacity: number = Number(roomCapacityForm.value);

  if (roomTitleForm.value === "" || isNaN(capacity) || capacity <= 0) {
    alert("pls enter valid name or capacity");
    return;
  }
  roomAddBtn.disabled = true;
  try {
    if (editingId === null) {
      await addRoom({ title, capacity });
    } else {
      await updateRoom(editingId, { title, capacity });
      editingId = null;
      roomAddBtn.textContent = "Add";
      cancelEditBtn?.remove();
      cancelEditBtn = null;
    }
    renderRooms();
    roomForm.reset();
  } catch (error) {
    alert("Failed to save room");
  } finally {
    roomAddBtn.disabled = false;
  }
});

let cancelEditBtn: HTMLButtonElement | null = null;
function cancelEdit() {
  roomForm?.reset();
  if (!roomAddBtn || !cancelEditBtn) return;
  roomAddBtn.textContent = "Add";
  editingId = null;
  cancelEditBtn.remove();
  cancelEditBtn = null;
}

async function editRoom(id: string) {
  editingId = id;
  const room = rooms.find((room) => room.id === id);
  if (!room) return;
  if (!roomTitleForm || !roomCapacityForm || !roomAddBtn) return;
  roomTitleForm.value = room.title;
  roomCapacityForm.value = String(room.capacity);
  roomAddBtn.textContent = "Edit";
  cancelEditBtn = document.createElement("button");
  cancelEditBtn.textContent = "cancel edit";
  cancelEditBtn.type = "button";
  roomForm?.append(cancelEditBtn);
  cancelEditBtn.addEventListener("click", function () {
    cancelEdit();
  });
}
