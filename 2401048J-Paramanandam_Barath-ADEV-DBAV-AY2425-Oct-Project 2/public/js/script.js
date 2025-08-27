document.addEventListener("DOMContentLoaded", function () {
    const container = document.getElementById("vending-machine-container");

    const getStatusClass = (status) => {
        switch (status.toLowerCase()) {
            case "active":
                return "active";
            case "out of service":
                return "out-of-service";
            default:
                return "";
        }
    };

    const createModal = (content) => {
        const modal = document.createElement("div");
        modal.className = "modal";
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close-btn">&times;</span>
                ${content}
            </div>
        `;
        return modal;
    };

    const closeModal = (modal) => {
        modal.querySelector(".close-btn").addEventListener("click", () => {
            modal.remove();
        });
    };

    fetch("/vending-machines")
        .then((response) => response.json())
        .then((data) => {
            data.forEach((machine) => {
                const card = document.createElement("div");
                card.className = "card";

                const imageSrc = "/images/machinepic.png";

                card.innerHTML = `
                    <img src="${imageSrc}" alt="Vending Machine" class="vending-machine-image">
                    <h3>${machine.vendor_name}</h3>
                    <p>${machine.school}, Block: ${machine.block}, Floor: ${machine.floor}</p>
                    <button class="status-btn ${getStatusClass(machine.status_name)}" data-id="${machine.vending_machine_id}">
                        ${machine.status_name}
                    </button>
                    <button class="show-payment-btn" data-id="${machine.vending_machine_id}">Show Payment</button>
                    <button class="view-details-btn" data-id="${machine.vending_machine_id}">View Details</button>
                `;

                container.appendChild(card);
            });

            // functionality to "View Details" buttons
            document.querySelectorAll(".view-details-btn").forEach((button) => {
                button.addEventListener("click", function () {
                    const vendingMachineId = this.getAttribute("data-id");
                    // Redirect to the vending machine details page with the ID
                    window.location.href = `/itemspage.html?id=${vendingMachineId}`;
                });
            });
        



            document.querySelectorAll(".status-btn").forEach((button) => {
                button.addEventListener("click", function () {
                    const vendingMachineId = this.getAttribute("data-id");


                    // modal for updating the status
                    const modal = createModal(`
                        <h3>Update Vending Machine Status</h3>
                        <form id="update-status-form">
                            <label for="status">Select New Status:</label>
                            <select id="status" required>
                                <option value="1">Active</option>
                                <option value="2">Out of Service</option>
                            </select>
                            <button type="submit">Update Status</button>
                        </form>
                    `);
                    this.parentNode.appendChild(modal);
                    closeModal(modal);


                    // Handle form submission for updating status
                    const form = modal.querySelector("#update-status-form");
                    form.addEventListener("submit", function (e) {
                        e.preventDefault();
                        const newStatusId = form.querySelector("#status").value;


                        // Call the backend API to update the vending machine status
                        fetch(`/vending-machines/${vendingMachineId}/status`, {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json",
                            },
                            body: JSON.stringify({ status_id: parseInt(newStatusId, 10) }),
                        })
                            .then((response) => {
                                if (response.ok) {
                                    alert("Status updated successfully.");
                                    modal.remove();


                                    // Update the status button text and class based on new status
                                    let statusText;
                                    switch (parseInt(newStatusId, 10)) {
                                        case 1:
                                            statusText = "Active";
                                            break;
                                        case 2:
                                            statusText = "Out of Service";
                                            break;
                                        default:
                                            statusText = "Unknown";
                                    }


                                    button.textContent = statusText;
                                    button.className = `status-btn ${getStatusClass(statusText)}`;
                                } else {
                                    alert("Failed to update status.");
                                }
                            })
                            .catch((error) => {
                                console.error("Error updating status:", error);
                                alert("Error updating status. Please try again.");
                            });
                    });
                });
            });
            // Add functionality to "Show Payment" buttons
            document.querySelectorAll(".show-payment-btn").forEach((button) => {
                button.addEventListener("click", function () {
                    const vendingMachineId = this.getAttribute("data-id");
                    fetch(`/vending-machines/${vendingMachineId}/payment-methods`)
                        .then((response) => response.json())
                        .then((payments) => {
                            const paymentContent = payments.length
                                ? `<ul>${payments.map((payment) => `<li>${payment.payment_name}</li>`).join("")}</ul>`
                                : "<p>No payment methods available.</p>";
                            const modal = createModal(`<h3>Available Payment Methods</h3>${paymentContent}`);
                            this.parentNode.appendChild(modal);
                            closeModal(modal);
                        })
                        .catch((error) => {
                            console.error("Error fetching payment methods:", error);
                            alert("Error loading payment methods. Please try again.");
                        });
                });
            });
        })
        .catch((error) => {
            console.error("Error fetching vending machines:", error);
            alert("Error loading vending machines. Please refresh the page.");
        });
    });

