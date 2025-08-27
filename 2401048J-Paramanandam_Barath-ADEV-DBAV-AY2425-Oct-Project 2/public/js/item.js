document.addEventListener("DOMContentLoaded", function () {
    // Extract the vending machine ID from the URL
    const params = new URLSearchParams(window.location.search);
    const vendingMachineId = params.get("id");

    if (!vendingMachineId) {
        alert("Vending machine ID is missing!");
        return;
    }

    const lowStockThreshold = 15; 

    // Function to fetch and display vending machine items
    function fetchItems() {
        fetch(`/vending-machines/${vendingMachineId}/items`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch items.");
                }
                return response.json();
            })
            .then((items) => {
                const itemsContainer = document.getElementById("vending-machine-items");
                itemsContainer.innerHTML = ""; // Clear existing items

                items.forEach((item) => {
                    const itemCard = document.createElement("div");
                    itemCard.classList.add("item-card");

                    // Check for low stock
                    const isLowStock = item.item_quantity < lowStockThreshold;

                    itemCard.innerHTML = `
                        <img src="${item.item_image}" alt="${item.item_name}">
                        <div class="item-details">
                            <h4>${item.item_name}</h4>
                            <p>Cost: $${item.item_cost}</p>
                            <p>Availability: ${item.availability === 1 ? "Available" : "Unavailable"}</p>
                            <button class="update-item-btn" data-id="${item.item_id}">Update</button>
                            <button class="delete-item-btn" data-id="${item.item_id}">Delete</button>
                            <br>
                            <br>
                            ${isLowStock ? '<p class="low-stock">LOW STOCK</p>' : ""}
                        </div>
                    `;

                    
                    addEventListenersToItemCard(itemCard, item, vendingMachineId);

                    itemsContainer.appendChild(itemCard);
                });
            })
            .catch((error) => {
                console.error("Error fetching items:", error);
                alert("Error fetching items. Please try again.");
            });
    }

    
    function setupAddItemForm() {
        const addItemForm = document.getElementById("add-item-form");
        addItemForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const newItem = {
                item_name: document.getElementById("new-item-name").value,
                item_cost: parseFloat(document.getElementById("new-item-cost").value),
                item_image: document.getElementById("new-item-image").value,
                item_quantity: parseInt(document.getElementById("new-item-quantity").value, 10),
                availability: parseInt(document.getElementById("new-item-availability").value, 10),
            };

            fetch(`/vending-machines/${vendingMachineId}/items`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(newItem),
            })
                .then((response) => {
                    if (response.ok) {
                        alert("Item added successfully.");
                        fetchItems(); // Refresh the item list
                        addItemForm.reset(); // Clear the form
                    } else {
                        alert("Failed to add item.");
                    }
                })
                .catch((error) => {
                    console.error("Error adding item:", error);
                    alert("Error adding item. Please try again.");
                });
        });
    }

    function addEventListenersToItemCard(itemCard, item, vendingMachineId) {
        // Update Button
        itemCard.querySelector(".update-item-btn").addEventListener("click", () => {
            const updateForm = document.createElement("div");
            updateForm.classList.add("update-item-form");

            updateForm.innerHTML = `
                <form id="update-item-form">
                    <label for="update-item-name">Item Name:</label>
                    <input type="text" id="update-item-name" value="${item.item_name}" required>

                    <label for="update-item-cost">Item Cost:</label>
                    <input type="number" id="update-item-cost" value="${item.item_cost}" step="0.01" required>

                    <label for="update-item-image">Item Image URL:</label>
                    <input type="text" id="update-item-image" value="${item.item_image}" required>

                    <label for="update-item-quantity">Quantity:</label>
                    <input type="number" id="update-item-quantity" value="${item.item_quantity}" required>

                    <label for="update-availability">Availability:</label>
                    <select id="update-availability">
                        <option value="1" ${item.availability === 1 ? "selected" : ""}>Available</option>
                        <option value="0" ${item.availability === 0 ? "selected" : ""}>Unavailable</option>
                    </select>

                    <button type="button" id="update-btn">Update Item</button>
                </form>
            `;

            // Append the update form to the item card
            itemCard.appendChild(updateForm);

            // Handle the update action
            updateForm.querySelector("#update-btn").addEventListener("click", () => {
                const updatedItem = {
                    item_name: updateForm.querySelector("#update-item-name").value,
                    item_cost: parseFloat(updateForm.querySelector("#update-item-cost").value),
                    item_image: updateForm.querySelector("#update-item-image").value,
                    item_quantity: parseInt(updateForm.querySelector("#update-item-quantity").value, 10),
                    availability: parseInt(updateForm.querySelector("#update-availability").value, 10),
                };

                fetch(`/vending-machines/${vendingMachineId}/items/${item.item_id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(updatedItem),
                })
                    .then((response) => {
                        if (response.ok) {
                            alert("Item updated successfully.");
                            location.reload(); // Reload the page to refresh the item list
                        } else {
                            alert("Failed to update item.");
                        }
                    })
                    .catch((error) => {
                        console.error("Error updating item:", error);
                        alert("Error updating item. Please try again.");
                    });
            });
        });

        // Delete Button
        itemCard.querySelector(".delete-item-btn").addEventListener("click", () => {
            const confirmDelete = confirm("Are you sure you want to delete this item?");
            if (confirmDelete) {
                fetch(`/vending-machines/${vendingMachineId}/items/${item.item_id}`, {
                    method: "DELETE",
                })
                    .then((response) => {
                        if (response.ok) {
                            alert("Item deleted successfully.");
                            itemCard.remove(); // Remove the card
                        } else {
                            alert("Failed to delete item.");
                        }
                    })
                    .catch((error) => {
                        console.error("Error deleting item:", error);
                        alert("Error deleting item. Please try again.");
                    });
            }
        });
    }

    // Initialize functionality
    fetchItems(); 
    setupAddItemForm(); 
});
