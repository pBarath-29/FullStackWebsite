document.addEventListener('DOMContentLoaded', async () => {
    // Fetch filter options on page load
    try {
        const response = await fetch('/vending-machines/filters');
        const filters = await response.json();

        populateDropdown('school', filters.schools);
        populateDropdown('block', filters.blocks);
        populateDropdown('paymentMethod', filters.payment_methods);
        populateDropdown('availability', [{ value: '1', label: 'Available' }, { value: '0', label: 'Not Available' }]);
    } catch (error) {
        console.error('Error fetching filter options:', error);
    }

    // Populate dropdown options
    function populateDropdown(id, options) {
        const dropdown = document.getElementById(id);
        options.forEach(option => {
            const value = typeof option === 'object' ? option.value : option;
            const label = typeof option === 'object' ? option.label : option;
            const optionElement = document.createElement('option');
            optionElement.value = value;
            optionElement.textContent = label;
            dropdown.appendChild(optionElement);
        });
    }

    //event listener for the search button
    document.getElementById('searchButton').addEventListener('click', async () => {
        const itemName = document.getElementById('itemName').value;
        const school = document.getElementById('school').value;
        const block = document.getElementById('block').value;
        const paymentMethod = document.getElementById('paymentMethod').value;
        const availability = document.getElementById('availability').value;

        // Build query parameters
        const queryParams = new URLSearchParams({
            item_name: itemName,
            school,
            block,
            payment_method: paymentMethod,
            availability,
        });

        // Fetch search results
        try {
            const response = await fetch(`/vending-machines/search?${queryParams}`);
            const results = await response.json();
            displayResults(results);
        } catch (error) {
            console.error('Error fetching search results:', error);
        }
    });

    // Display search results in a table
    function displayResults(results) {
        const resultsDiv = document.getElementById('results');
        resultsDiv.innerHTML = ''; // Clear previous results
        if (results.length === 0) {
            resultsDiv.textContent = 'No vending machines found.';
            return;
        }
        const table = document.createElement('table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Vendor Name</th>
                    <th>School</th>
                    <th>Block</th>
                    <th>Floor</th>
                    <th>Payment Methods</th>
                    <th>Item Name</th>
                    <th>Availability</th>
                </tr>
            </thead>
            <tbody>
                ${results.map(result => `
                    <tr>
                        <td>${result.vendor_name}</td>
                        <td>${result.school}</td>
                        <td>${result.block}</td>
                        <td>${result.floor}</td>
                        <td>${result.payment_name}</td>
                        <td>${result.item_name || 'N/A'}</td>
                        <td>${result.availability ? 'Available' : 'Not Available'}</td>
                    </tr>
                `).join('')}
            </tbody>
        `;
        resultsDiv.appendChild(table);
    }

    // Admin tools fade-out effect
    document.getElementById('adminToolsLink').addEventListener('click', function(e) {
        e.preventDefault();  
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = 0;
        setTimeout(function() {
            window.location.href = 'website.html';
        }, 500);  
    });
});

