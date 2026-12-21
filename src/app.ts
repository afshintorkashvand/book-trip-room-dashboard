
import { renderBooks } from "./pages/book.js";
import { renderTrips } from "./pages/trip.js";
import { renderRooms } from "./pages/room.js";

const openMenuBtn = document.getElementById("openMenu");
const closeMenuBtn = document.getElementById("cancelNavbar");
const navbar = document.getElementById("navbar");
const booksMenuBtn = document.getElementById("navBooks");
const tripsMenuBtn = document.getElementById("navTrips");
const roomsMenuBtn = document.getElementById("navRooms");

const sectionBook = document.getElementById("books-section");
const sectionTrip = document.getElementById("trips-section");
const sectionRoom = document.getElementById("rooms-section");

function openMenu() {
  if (!openMenuBtn || !closeMenuBtn || !navbar) return;
  openMenuBtn.hidden = true;
  closeMenuBtn.hidden = false;
  navbar.hidden = false;
}

function closeMenu() {
  if (
    !openMenuBtn ||
    !closeMenuBtn ||
    !navbar ||
    !sectionBook ||
    !sectionTrip ||
    !sectionRoom
  )
    return;
  openMenuBtn.hidden = false;
  closeMenuBtn.hidden = true;
  navbar.hidden = true;
  sectionBook.hidden = true;
  sectionTrip.hidden = true;
  sectionRoom.hidden = true;
}

openMenuBtn?.addEventListener("click", openMenu);

closeMenuBtn?.addEventListener("click", closeMenu);

booksMenuBtn?.addEventListener("click",function(){
    if(!sectionBook || !sectionTrip || !sectionRoom)return
    sectionTrip.hidden = true
    sectionRoom.hidden = true
    sectionBook.hidden = false
    renderBooks()
})

tripsMenuBtn?.addEventListener("click", function(){
  if(!sectionBook || !sectionTrip || !sectionRoom)return
    sectionTrip.hidden = false
    sectionRoom.hidden = true
    sectionBook.hidden = true
    renderTrips()
})

roomsMenuBtn?.addEventListener("click", function () {
  if (!sectionBook || !sectionTrip || !sectionRoom) return;
  sectionBook.hidden = true;
  sectionTrip.hidden = true;
  sectionRoom.hidden = false;
  renderRooms();
});