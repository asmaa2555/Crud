// --- Global Variables ---
var contacts = [];
var editMode = false;
var currentId = null;


var contactsList = document.getElementById("contactsList");
var searchInput = document.getElementById("searchInput");
var totalCount = document.getElementById("totalCount");
var favCount = document.getElementById("favCount");
var emergencyCount = document.getElementById("emergencyCount");
var favSidebar = document.getElementById("favoritesSidebar");
var emerSidebar = document.getElementById("emergencySidebar");
var contactForm = document.getElementById("contactForm");
var modalEl = document.getElementById("contactModal");
var modalTitle = document.querySelector("#modalTitle");
var avatarPreview = document.querySelector("#avatarPreview");

// --- Initialization ---
window.addEventListener("DOMContentLoaded", function () {
  console.log("Application Started...");
  loadContacts();
  renderAll();

  
  document
    .getElementById("addContactBtn")
    .addEventListener("click", openAddModal);
  contactForm.addEventListener("submit", handleFormSubmit);

  searchInput.addEventListener("input", function (e) {
    renderContacts(e.target.value.toLowerCase());
  });

  var closeButtons = modalEl.querySelectorAll('[data-bs-dismiss="modal"]');
  for (var i = 0; i < closeButtons.length; i++) {
    closeButtons[i].addEventListener("click", closeModal);
  }

  window.addEventListener("click", function (event) {
    if (event.target == modalEl) {
      closeModal();
    }
  });
});


function openAddModal() {
  modalEl.style.display = "block";
  modalEl.classList.add("show");
  modalEl.style.backgroundColor = "rgba(0,0,0,0.5)";
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modalEl.style.display = "none";
  modalEl.classList.remove("show");
  modalEl.style.backgroundColor = "transparent";
  document.body.style.overflow = "auto";
  resetModalForm();
}

function resetModalForm() {
  contactForm.reset();
  editMode = false;
  currentId = null;
  modalTitle.innerText = "Add New Contact";
  avatarPreview.className =
    "w-24 h-24 rounded-circle bg-gradient-blue d-flex align-items-center justify-content-center text-white fs-2 fw-bold shadow-sm";
  avatarPreview.innerHTML = '<i class="fas fa-user"></i>';
  hideErrors();
}

// --- Logic Functions ---

function loadContacts() {
  var stored = localStorage.getItem("contactsHub_data");
  if (stored) {
    contacts = JSON.parse(stored);
  } else {
    contacts = [
      {
        id: "1",
        name: "Asmaa Ahmed",
        phone: "01008144578",
        email: "as2313@gmail.com",
        address: "Cairo, Egypt",
        notes: "Friend from college.",
        group: "Friends",
        isFavorite: true,
        isEmergency: false,
        initials: "NS",
        colorClass: "bg-gradient-teal",
      },
    ];
    saveContacts();
  }
}

function saveContacts() {
  localStorage.setItem("contactsHub_data", JSON.stringify(contacts));
  renderAll();
}

function renderAll() {
  renderContacts(searchInput.value.toLowerCase());
  updateStats();
  renderSidebars();
}

function handleFormSubmit(e) {
  e.preventDefault();

  var name = document.getElementById("contactName").value.trim();
  var phone = document.getElementById("contactPhone").value.trim();
  var email = document.getElementById("contactEmail").value.trim();
  var address = document.getElementById("contactAddress").value.trim();
  var notes = document.getElementById("contactNotes").value.trim();
  var group = document.getElementById("contactGroup").value;
  var isFav = document.getElementById("contactFavorite").checked;
  var isEmer = document.getElementById("contactEmergency").checked;

  if (!validate(name, phone, email)) return;

  if (editMode) {
    var idx = contacts.findIndex(function (c) {
      return c.id === currentId;
    });
    if (idx > -1) {
      contacts[idx].name = name;
      contacts[idx].phone = phone;
      contacts[idx].email = email;
      contacts[idx].address = address;
      contacts[idx].notes = notes;
      contacts[idx].group = group;
      contacts[idx].isFavorite = isFav;
      contacts[idx].isEmergency = isEmer;
      contacts[idx].initials = getInitials(name);

      Swal.fire({
        icon: "success",
        title: "Updated!",
        text: "Contact details have been updated.",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  } else {
    var newId = generateUniqueId();
    var newContact = {
      id: newId,
      name: name,
      phone: phone,
      email: email,
      address: address,
      notes: notes,
      group: group,
      isFavorite: isFav,
      isEmergency: isEmer,
      initials: getInitials(name),
      colorClass: getRandomGradient(),
    };
    contacts.push(newContact);

    Swal.fire({
      icon: "success",
      title: "Added!",
      text: "New contact has been added.",
      timer: 1500,
      showConfirmButton: false,
    });
  }

  saveContacts();
  closeModal();
}

function generateUniqueId() {
  var id;
  var exists;
  do {
    id = Math.floor(Math.random() * 1000000).toString();
    exists = false;
    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].id === id) {
        exists = true;
        break;
      }
    }
  } while (exists);
  return id;
}

function deleteContactHandler(id) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#7c3aed",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      contacts = contacts.filter(function (c) {
        return c.id !== id;
      });
      saveContacts();

      Swal.fire("Deleted!", "The contact has been deleted.", "success");
    }
  });
}

function editContactHandler(id) {
  var contact = contacts.find(function (c) {
    return c.id === id;
  });
  if (!contact) return;

  document.getElementById("contactName").value = contact.name;
  document.getElementById("contactPhone").value = contact.phone;
  document.getElementById("contactEmail").value = contact.email;
  document.getElementById("contactAddress").value = contact.address;
  document.getElementById("contactNotes").value = contact.notes || "";
  document.getElementById("contactGroup").value = contact.group;
  document.getElementById("contactFavorite").checked = contact.isFavorite;
  document.getElementById("contactEmergency").checked = contact.isEmergency;

  avatarPreview.className =
    "w-24 h-24 rounded-circle " +
    contact.colorClass +
    " d-flex align-items-center justify-content-center text-white fs-2 fw-bold shadow-sm";
  avatarPreview.innerHTML = contact.initials;

  editMode = true;
  currentId = id;
  modalTitle.innerText = "Edit Contact";

  openAddModal();
}

function toggleFavorite(id) {
  var contact = contacts.find(function (c) {
    return c.id === id;
  });
  if (contact) {
    contact.isFavorite = !contact.isFavorite;
    saveContacts();
  }
}

function toggleEmergency(id) {
  var contact = contacts.find(function (c) {
    return c.id === id;
  });
  if (contact) {
    contact.isEmergency = !contact.isEmergency;
    saveContacts();
  }
}

// --- Rendering ---

function renderContacts(query) {
  while (contactsList.firstChild) {
    contactsList.removeChild(contactsList.firstChild);
  }

  var filtered = contacts.filter(function (c) {
    return (
      c.name.toLowerCase().includes(query) ||
      c.phone.includes(query) ||
      c.email.toLowerCase().includes(query)
    );
  });

  if (filtered.length === 0) {
    contactsList.innerHTML =
      '<div class="col-12 text-center py-5"><p class="text-muted">No contacts found.</p></div>';
    return;
  }

  filtered.forEach(function (c) {
    var groupBadgeClass = getGroupBadgeClass(c.group);

    var noteHtml = c.notes
      ? `<div class="d-flex align-items-start gap-2 mt-2 p-2 bg-slate-50 rounded-lg border border-gray-100">
                <i class="fas fa-sticky-note text-gray-400 text-xs mt-1"></i>
                <p class="text-xs text-gray-600 mb-0 fst-italic text-truncate" style="max-width: 100%;">${c.notes}</p>
            </div>`
      : "";

    var cardHTML = `
        <div class="col-12 col-md-6 col-xl-6">
            <div class="card card-hover bg-white rounded-2xl border border-gray-100 shadow-sm h-100 overflow-hidden d-flex flex-column">
                <div class="p-3 pb-2 flex-grow-1">
                    <div class="d-flex align-items-start gap-3">
                        <div class="position-relative flex-shrink-0">
                            <div class="initials-box rounded-xl ${
                              c.colorClass
                            } d-flex align-items-center justify-content-center text-white shadow-sm">
                                ${c.initials}
                            </div>
                            ${
                              c.isFavorite
                                ? '<div class="position-absolute top-0 start-100 translate-middle p-1 bg-warning border border-2 border-white rounded-circle"><span class="visually-hidden">Star</span></div>'
                                : ""
                            }
                        </div>
                        <div class="flex-grow-1 min-w-0 pt-1">
                            <h3 class="fs-6 fw-bold text-dark text-truncate mb-1">${
                              c.name
                            }</h3>
                            <div class="d-flex align-items-center gap-2">
                                <div class="bg-blue-50 text-primary rounded px-2 py-0.5 d-flex align-items-center justify-content-center" style="background-color:#eff6ff; width:24px; height:24px;">
                                    <i class="fas fa-phone text-xs"></i>
                                </div>
                                <span class="text-muted text-sm text-truncate">${
                                  c.phone
                                }</span>
                            </div>
                        </div>
                    </div>

                    <div class="mt-3 d-flex flex-column gap-2">
                        ${
                          c.email
                            ? `
                        <div class="d-flex align-items-center gap-2">
                            <div class="rounded bg-violet-50 d-flex align-items-center justify-content-center text-violet-600" style="background-color:#f5f3ff; width:28px; height:28px;">
                                <i class="fas fa-envelope text-xs"></i>
                            </div>
                            <span class="text-gray-600 text-sm text-truncate">${c.email}</span>
                        </div>`
                            : ""
                        }
                        
                        ${
                          c.address
                            ? `
                        <div class="d-flex align-items-center gap-2">
                            <div class="rounded bg-emerald-50 d-flex align-items-center justify-content-center text-success" style="background-color:#ecfdf5; width:28px; height:28px;">
                                <i class="fas fa-location-dot text-xs"></i>
                            </div>
                            <span class="text-gray-600 text-sm text-truncate">${c.address}</span>
                        </div>`
                            : ""
                        }
                    </div>

                    ${noteHtml}

                    <div class="mt-3">
                        <span class="badge ${groupBadgeClass} border fw-medium px-2 py-1 rounded text-uppercase" style="font-size: 0.65rem; letter-spacing: 0.05em;">${
      c.group
    }</span>
                    </div>
                </div>

                <div class="card-footer bg-slate-50 border-top border-gray-100 py-2 px-3 d-flex align-items-center justify-content-between">
                    <div class="d-flex gap-2">
                        <a href="tel:${
                          c.phone
                        }" class="action-btn btn-call" title="Call"><i class="fas fa-phone text-sm"></i></a>
                        ${
                          c.email
                            ? `<a href="mailto:${c.email}" class="action-btn btn-email" title="Email"><i class="fas fa-envelope text-sm"></i></a>`
                            : ""
                        }
                    </div>
                    <div class="d-flex gap-2">
                        <button onclick="toggleFavorite('${
                          c.id
                        }')" class="action-btn btn-fav ${
      c.isFavorite ? "text-amber-400" : "text-gray-400"
    }" title="Favorite"><i class="fas fa-star"></i></button>
                        <button onclick="toggleEmergency('${
                          c.id
                        }')" class="action-btn btn-emer ${
      c.isEmergency ? "active" : ""
    }" title="Emergency"><i class="${
      c.isEmergency ? "fas" : "far"
    } fa-heart"></i></button>
                        <button onclick="editContactHandler('${
                          c.id
                        }')" class="action-btn btn-edit" title="Edit"><i class="fas fa-pen text-sm"></i></button>
                        <button onclick="deleteContactHandler('${
                          c.id
                        }')" class="action-btn btn-del" title="Delete"><i class="fas fa-trash text-sm"></i></button>
                    </div>
                </div>
            </div>
        </div>
        `;
    contactsList.insertAdjacentHTML("beforeend", cardHTML);
  });
}

function renderSidebars() {
  var favs = contacts.filter(function (c) {
    return c.isFavorite;
  });
  favSidebar.innerHTML = "";

  if (favs.length === 0) {
    favSidebar.innerHTML =
      '<p class="text-center text-muted text-xs py-3">No favorites</p>';
  } else {
    favs.forEach(function (c) {
      favSidebar.innerHTML += `
            <div class="d-flex align-items-center gap-3 p-2 rounded-xl hover-bg-light transition-all cursor-pointer mb-2" onclick="editContactHandler('${c.id}')">
                <div class="flex-shrink-0">
                    <div class="w-10 h-10 rounded-lg ${c.colorClass} d-flex align-items-center justify-content-center text-white text-xs fw-bold" style="width:40px; height:40px;">${c.initials}</div>
                </div>
                <div class="flex-grow-1 min-w-0">
                    <h4 class="text-sm fw-medium text-dark text-truncate mb-0">${c.name}</h4>
                    <p class="text-xs text-muted text-truncate mb-0">${c.phone}</p>
                </div>
                <a href="tel:${c.phone}" class="flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-50 text-success d-flex align-items-center justify-content-center" style="width:32px; height:32px;">
                    <i class="fas fa-phone text-xs"></i>
                </a>
            </div>`;
    });
  }

  var emer = contacts.filter(function (c) {
    return c.isEmergency;
  });
  emerSidebar.innerHTML = "";

  if (emer.length === 0) {
    emerSidebar.innerHTML =
      '<p class="text-center text-muted text-xs py-3">No emergency contacts</p>';
  } else {
    emer.forEach(function (c) {
      emerSidebar.innerHTML += `
            <div class="d-flex align-items-center gap-3 p-2 rounded-xl hover-bg-light transition-all cursor-pointer mb-2">
                 <div class="flex-shrink-0">
                    <div class="w-10 h-10 rounded-lg bg-gradient-rose d-flex align-items-center justify-content-center text-white text-xs fw-bold" style="width:40px; height:40px;">${c.initials}</div>
                </div>
                <div class="flex-grow-1 min-w-0">
                    <h4 class="text-sm fw-medium text-dark text-truncate mb-0">${c.name}</h4>
                    <p class="text-xs text-rose-500 text-truncate mb-0">Emergency Contact</p>
                </div>
                <a href="tel:${c.phone}" class="flex-shrink-0 w-8 h-8 rounded-lg bg-rose-50 text-rose-500 d-flex align-items-center justify-content-center" style="width:32px; height:32px;">
                    <i class="fas fa-phone text-xs"></i>
                </a>
            </div>`;
    });
  }
}

function updateStats() {
  totalCount.innerText = contacts.length;
  favCount.innerText = contacts.filter(function (c) {
    return c.isFavorite;
  }).length;
  emergencyCount.innerText = contacts.filter(function (c) {
    return c.isEmergency;
  }).length;
}

// --- Helpers ---

function getGroupBadgeClass(group) {
  var badgeClass = "";
  switch (group) {
    case "Family":
      badgeClass = "bg-primary-subtle text-primary border-primary-subtle";
      break;
    case "Friends":
      badgeClass = "bg-info-subtle text-info-emphasis border-info-subtle";
      break;
    case "Work":
      badgeClass =
        "bg-warning-subtle text-warning-emphasis border-warning-subtle";
      break;
    default:
      badgeClass = "bg-light text-secondary border-secondary-subtle";
  }
  return badgeClass;
}

function validate(name, phone, email) {
  var valid = true;
  hideErrors();

  if (name.length < 2) {
    document.getElementById("nameError").classList.remove("d-none");
    valid = false;
  }

  var phoneRegex = /^01[0125][0-9]{8}$/;
  if (!phoneRegex.test(phone)) {
    document.getElementById("phoneError").classList.remove("d-none");
    valid = false;
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.getElementById("emailError").classList.remove("d-none");
    valid = false;
  }

  return valid;
}

function hideErrors() {
  var errors = document.querySelectorAll(".text-danger.text-xs");
  errors.forEach(function (el) {
    el.classList.add("d-none");
  });
}

function getInitials(name) {
  var parts = name.split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

function getRandomGradient() {
  var grads = [
    "bg-gradient-violet",
    "bg-gradient-blue",
    "bg-gradient-emerald",
    "bg-gradient-amber",
    "bg-gradient-rose",
    "bg-gradient-teal",
  ];
  return grads[Math.floor(Math.random() * grads.length)];
}

