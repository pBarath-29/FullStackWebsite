var express = require("express");
var db = require('./db-connections');
var app = express();
app.use(express.json());

app.use(express.static("./public"));



// Get all vending machines
app.route("/vending-machines").get(function(req, res) {
    const query = `
        SELECT vm.vending_machine_id, vm.vendor_name, vm.status_id, 
               l.school, l.block, l.floor, s.status_name
        FROM vending_machine vm
        JOIN location l ON vm.location_id = l.location_id
        JOIN status s ON vm.status_id = s.status_id;
    `;
    db.query(query, function(err, results) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});


// Get all items in a vending machine
app.route("/vending-machines/:vendingMachineId/items").get(function (req, res) {
    const vendingMachineId = req.params.vendingMachineId;

    
    if (!vendingMachineId || isNaN(vendingMachineId)) {
        return res.status(400).json({ error: "Invalid or missing vendingMachineId" });
    }

    //to check if the vending machine exists
    const checkMachineQuery = `
        SELECT COUNT(*) AS count
        FROM vending_machine
        WHERE vending_machine_id = ?;
    `;

    db.query(checkMachineQuery, [vendingMachineId], function (err, result) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // If no vending machine exists with the given ID
        if (result[0].count === 0) {
            return res.status(404).json({ error: "Vending machine not found" });
        }

        // to get all items in the vending machine
        const getItemsQuery = `
            SELECT i.item_id, i.item_name, i.item_cost, i.item_image, i.availability, i.item_quantity
            FROM item i
            JOIN vending_item vi ON i.item_id = vi.item_id
            WHERE vi.vending_machine_id = ?;
        `;
        db.query(getItemsQuery, [vendingMachineId], function (err, results) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json(results);
        });
    });
});




app.route("/vending-machines/:vendingMachineId/items/:itemId").delete(function (req, res) {
    const vendingMachineId = req.params.vendingMachineId;
    const itemId = req.params.itemId;

    if (!vendingMachineId || isNaN(vendingMachineId) || !itemId || isNaN(itemId)) {
        return res.status(400).json({ error: "Invalid or missing vendingMachineId or itemId" });
    }

    // to check if the vending machine exists
    const checkMachineQuery = `
        SELECT COUNT(*) AS count
        FROM vending_machine
        WHERE vending_machine_id = ?;
    `;

    db.query(checkMachineQuery, [vendingMachineId], function (err, result) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // If the vending machine does not exist
        if (result[0].count === 0) {
            return res.status(404).json({ error: "Vending machine not found" });
        }

        // to check if the item exists in the vending machine
        const checkItemQuery = `
            SELECT COUNT(*) AS count
            FROM vending_item
            WHERE vending_machine_id = ? AND item_id = ?;
        `;

        db.query(checkItemQuery, [vendingMachineId, itemId], function (err, result) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            // If the item does not exist in the vending machine
            if (result[0].count === 0) {
                return res.status(404).json({ error: "Item not found in the vending machine" });
            }

            // to delete the item from the specific vending machine
            const deleteItemFromVendingMachineQuery = `
                DELETE FROM vending_item
                WHERE vending_machine_id = ? AND item_id = ?;
            `;

            db.query(deleteItemFromVendingMachineQuery, [vendingMachineId, itemId], function (err) {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }
                res.json({ message: "Item removed from the vending machine successfully" });
            });
        });
    });
});



// Get all payment methods for a vending machine
app.route("/vending-machines/:vendingMachineId/payment-methods").get(function (req, res) {
    const vendingMachineId = req.params.vendingMachineId;

    if (!vendingMachineId || isNaN(vendingMachineId)) {
        return res.status(400).json({ error: "Invalid or missing vendingMachineId" });
    }

    // to check if the vending machine exists
    const checkMachineQuery = `
        SELECT COUNT(*) AS count
        FROM vending_machine
        WHERE vending_machine_id = ?;
    `;

    db.query(checkMachineQuery, [vendingMachineId], function (err, result) {
        if (err) {
            console.error("Error checking vending machine existence:", err); 
            return res.status(500).json({ error: "Internal server error while verifying vending machine" });
        }

        // If the vending machine does not exist
        if (result[0].count === 0) {
            return res.status(404).json({ error: "Vending machine not found" });
        }

        //  to get payment methods for the vending machine
        const query = `
            SELECT pm.payment_id, pm.payment_name
            FROM payment_method pm
            JOIN vending_payment vp ON pm.payment_id = vp.payment_id
            WHERE vp.vending_id = ?;
        `;

        db.query(query, [vendingMachineId], function (err, results) {
            if (err) {
                console.error("Error retrieving payment methods:", err); 
                return res.status(500).json({ error: "Internal server error while retrieving payment methods" });
            }

            if (results.length === 0) {
                return res.status(404).json({ error: "No payment methods found for this vending machine" });
            }

            res.json(results);
        });
    });
});


// Get all statuses for a vending machine
app.route("/vending-machines/:vendingMachineId/status").get(function (req, res) {
    const vendingMachineId = req.params.vendingMachineId;

    if (!vendingMachineId || isNaN(vendingMachineId)) {
        return res.status(400).json({ error: "Invalid or missing vendingMachineId" });
    }

    // to check if the vending machine exists
    const checkMachineQuery = `
        SELECT COUNT(*) AS count
        FROM vending_machine
        WHERE vending_machine_id = ?;
    `;

    db.query(checkMachineQuery, [vendingMachineId], function (err, result) {
        if (err) {
            console.error("Error checking vending machine existence:", err);
            return res.status(500).json({ error: "Internal server error while verifying vending machine" });
        }

        // If the vending machine does not exist
        if (result[0].count === 0) {
            return res.status(404).json({ error: "Vending machine not found" });
        }

        //  to get statuses for the vending machine
        const query = `
            SELECT s.status_id, s.status_name
            FROM status s
            JOIN vending_machine vm ON s.status_id = vm.status_id
            WHERE vm.vending_machine_id = ?;
        `;

        db.query(query, [vendingMachineId], function (err, results) {
            if (err) {
                console.error("Error retrieving statuses:", err);
                return res.status(500).json({ error: "Internal server error while retrieving statuses" });
            }

            if (results.length === 0) {
                return res.status(404).json({ error: "No statuses found for this vending machine" });
            }

            res.json(results);
        });
    });
});


// Get all locations
app.route("/locations").get(function (req, res) {
    const query = `
        SELECT location_id, school, block, floor
        FROM location;
    `;

    db.query(query, function (err, results) {
        if (err) {
            console.error("Error retrieving locations:", err);
            return res.status(500).json({ error: "Internal server error while retrieving locations" });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: "No locations found" });
        }

        res.json(results);
    });
});



// Fetch low stock items for a vending machine
app.route("/vending-machines/:vendingMachineId/low-stock-items").get(function (req, res) {
    const vendingMachineId = req.params.vendingMachineId;
    const threshold = 15;

    if (!vendingMachineId || isNaN(vendingMachineId)) {
        return res.status(400).json({ error: "Invalid or missing vendingMachineId" });
    }

    //  to check if the vending machine exists
    const checkMachineQuery = `
        SELECT COUNT(*) AS count
        FROM vending_machine
        WHERE vending_machine_id = ?;
    `;

    db.query(checkMachineQuery, [vendingMachineId], function (err, result) {
        if (err) {
            console.error("Error checking vending machine existence:", err);
            return res.status(500).json({ error: "Internal server error while verifying vending machine" });
        }

        if (result[0].count === 0) {
            return res.status(404).json({ error: "Vending machine not found" });
        }

        //  to fetch low stock items
        const query = `
            SELECT i.item_id, i.item_name, i.item_cost, i.item_quantity
            FROM vending_machine.item i
            JOIN vending_machine.vending_item vi ON i.item_id = vi.item_id
            JOIN vending_machine.vending_machine vm ON vi.vending_machine_id = vm.vending_machine_id
            WHERE vm.vending_machine_id = ? AND i.item_quantity < ?;
        `;

        db.query(query, [vendingMachineId, threshold], function (err, results) {
            if (err) {
                console.error("Error fetching low stock items:", err);
                return res.status(500).json({ error: "Internal server error while fetching low stock items" });
            }

            if (results.length === 0) {
                return res.status(200).json({ message: "No low stock items found." });
            }

            res.json(results);
        });
    });
});




// Add a new item to a vending machine
app.route("/vending-machines/:vendingMachineId/items").post(function (req, res) {
    const vendingMachineId = req.params.vendingMachineId;
    const { item_name, item_cost, item_image, availability, item_quantity } = req.body;

    if (!vendingMachineId || isNaN(vendingMachineId)) {
        return res.status(400).json({ error: "Invalid or missing vendingMachineId" });
    }

    if (!item_name || !item_cost || !item_image || availability === undefined || item_quantity === undefined) {
        return res.status(400).json({ error: "Missing required fields in the request body" });
    }

    const checkMachineQuery = `
        SELECT COUNT(*) AS count
        FROM vending_machine
        WHERE vending_machine_id = ?;
    `;
    db.query(checkMachineQuery, [vendingMachineId], function (err, result) {
        if (err) {
            console.error("Error checking vending machine existence:", err);
            return res.status(500).json({ error: "Internal server error while verifying vending machine" });
        }

        if (result[0].count === 0) {
            return res.status(404).json({ error: "Vending machine not found" });
        }

        // Insert the new item into the `item` table
        const insertItemQuery = `
            INSERT INTO item (item_name, item_cost, item_image, availability, item_quantity)
            VALUES (?, ?, ?, ?, ?);
        `;
        db.query(insertItemQuery, [item_name, item_cost, item_image, availability, item_quantity], function (err, result) {
            if (err) {
                console.error("Error adding item:", err);
                return res.status(500).json({ error: "Internal server error while adding item" });
            }

            const itemId = result.insertId;

            // Link the item to the vending machine in the `vending_item` table
            const addItemToVendingMachineQuery = `
                INSERT INTO vending_item (vending_machine_id, item_id)
                VALUES (?, ?);
            `;
            db.query(addItemToVendingMachineQuery, [vendingMachineId, itemId], function (err2) {
                if (err2) {
                    console.error("Error linking item to vending machine:", err2);
                    return res.status(500).json({ error: "Internal server error while linking item to vending machine" });
                }

                res.status(201).json({ message: "Item added to vending machine successfully", item_id: itemId });
            });
        });
    });
});


// Update vending machine status
app.route("/vending-machines/:vendingMachineId/status").put(function (req, res) {
    const vendingMachineId = req.params.vendingMachineId;
    const { status_id } = req.body;

    if (!vendingMachineId || isNaN(vendingMachineId)) {
        return res.status(400).json({ error: "Invalid or missing vendingMachineId" });
    }

    if (!status_id || isNaN(status_id)) {
        return res.status(400).json({ error: "Invalid or missing status_id" });
    }

    // Check if the vending machine exists
    const checkMachineQuery = `
        SELECT COUNT(*) AS count
        FROM vending_machine
        WHERE vending_machine_id = ?;
    `;
    db.query(checkMachineQuery, [vendingMachineId], function (err, result) {
        if (err) {
            console.error("Error checking vending machine existence:", err);
            return res.status(500).json({ error: "Internal server error while verifying vending machine" });
        }

        if (result[0].count === 0) {
            return res.status(404).json({ error: "Vending machine not found" });
        }

        // Check if the status exists
        const checkStatusQuery = `
            SELECT COUNT(*) AS count
            FROM status
            WHERE status_id = ?;
        `;
        db.query(checkStatusQuery, [status_id], function (err2, result2) {
            if (err2) {
                console.error("Error checking status existence:", err2);
                return res.status(500).json({ error: "Internal server error while verifying status" });
            }

            if (result2[0].count === 0) {
                return res.status(404).json({ error: "Status not found" });
            }

            // Update the vending machine status
            const updateQuery = `
                UPDATE vending_machine
                SET status_id = ?
                WHERE vending_machine_id = ?;
            `;
            db.query(updateQuery, [status_id, vendingMachineId], function (err3) {
                if (err3) {
                    console.error("Error updating vending machine status:", err3);
                    return res.status(500).json({ error: "Internal server error while updating status" });
                }

                res.json({ message: "Vending machine status updated successfully" });
            });
        });
    });
});



// Update item info
app.route("/vending-machines/:vendingMachineId/items/:itemId").put(function (req, res) {
    const vendingMachineId = req.params.vendingMachineId;
    const itemId = req.params.itemId;
    const { item_name, item_cost, item_image, availability, item_quantity } = req.body;

    if (!vendingMachineId || isNaN(vendingMachineId)) {
        return res.status(400).json({ error: "Invalid or missing vendingMachineId" });
    }
    if (!itemId || isNaN(itemId)) {
        return res.status(400).json({ error: "Invalid or missing itemId" });
    }

    if (!item_name || !item_cost || !item_image || availability === undefined || item_quantity === undefined) {
        return res.status(400).json({ error: "Missing required fields in request body" });
    }

    // Check if the vending machine exists
    const checkMachineQuery = `
        SELECT COUNT(*) AS count
        FROM vending_machine
        WHERE vending_machine_id = ?;
    `;
    db.query(checkMachineQuery, [vendingMachineId], function (err, result) {
        if (err) {
            console.error("Error checking vending machine existence:", err);
            return res.status(500).json({ error: "Internal server error while verifying vending machine" });
        }

        if (result[0].count === 0) {
            return res.status(404).json({ error: "Vending machine not found" });
        }

        const checkItemQuery = `
            SELECT COUNT(*) AS count
            FROM vending_item
            WHERE vending_machine_id = ? AND item_id = ?;
        `;
        db.query(checkItemQuery, [vendingMachineId, itemId], function (err2, result2) {
            if (err2) {
                console.error("Error checking item existence:", err2);
                return res.status(500).json({ error: "Internal server error while verifying item" });
            }

            if (result2[0].count === 0) {
                return res.status(404).json({ error: "Item not found in the specified vending machine" });
            }

            // Update the item information
            const updateQuery = `
                UPDATE item
                SET item_name = ?, item_cost = ?, item_image = ?, availability = ?, item_quantity = ?
                WHERE item_id = ?;
            `;
            db.query(updateQuery, [item_name, item_cost, item_image, availability, item_quantity, itemId], function (err3) {
                if (err3) {
                    console.error("Error updating item information:", err3);
                    return res.status(500).json({ error: "Internal server error while updating item information" });
                }

                res.json({ message: "Item updated successfully" });
            });
        });
    });
});






app.route("/vending-machines/search").get(function (req, res) {
    const { school, block, payment_method, item_name, availability } = req.query;

    let query = `
        SELECT vm.vending_machine_id, vm.vendor_name, l.school, l.block, l.floor, pm.payment_name, i.item_name, i.availability
        FROM vending_machine vm
        JOIN location l ON vm.location_id = l.location_id
        JOIN vending_payment vp ON vm.vending_machine_id = vp.vending_id
        JOIN payment_method pm ON vp.payment_id = pm.payment_id
        LEFT JOIN vending_item vi ON vm.vending_machine_id = vi.vending_machine_id
        LEFT JOIN item i ON vi.item_id = i.item_id
        WHERE 1=1
    `;
    const params = [];

    // Add filters based on query parameters
    if (school) {
        query += " AND l.school = ?";
        params.push(school);
    }
    if (block) {
        query += " AND l.block = ?";
        params.push(block);
    }
    if (payment_method) {
        query += " AND pm.payment_name = ?";
        params.push(payment_method);
    }
    if (item_name) {
        query += " AND i.item_name LIKE ?";
        params.push(`%${item_name}%`);
    }
    
    if (availability !== undefined) {
        query += " AND i.availability = ?";
        params.push(availability);
    }

    db.query(query, params, function (err, results) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

app.route('/vending-machines/filters').get(async (req, res) => {
    try {   
        const queries = {
            schools: `SELECT DISTINCT school FROM location`,
            blocks: `SELECT DISTINCT block FROM location`,
            payment_methods: `SELECT DISTINCT payment_name FROM payment_method`,
            items: `SELECT DISTINCT item_name FROM item`
        };

        const results = {};
        for (const [key, query] of Object.entries(queries)) {
            results[key] = await new Promise((resolve, reject) => {
                db.query(query, (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows.map(row => Object.values(row)[0]));
                });
            });
        }

        res.json(results);
    } catch (error) {
        console.error('Error fetching filters:', error);
        res.status(500).json({ error: 'Failed to fetch filters' });
    }
});


app.listen(8080, "127.0.0.1")
console.log("Web server running @ https://127.0.0.1:8080")