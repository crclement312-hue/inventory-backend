const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// In-memory database (ganti dengan database real untuk production)
let data = {
    products: [],
    transactions: [],
    registeredDevices: []
};

// Health check
app.get('/', (req, res) => {
    res.json({ status: 'OK', message: 'Inventory API Running' });
});

// Get all data
app.get('/api/data', (req, res) => {
    res.json(data);
});

// Sync products
app.post('/api/products', (req, res) => {
    data.products = req.body.products;
    res.json({ status: 'success', message: 'Products synced' });
});

// Sync transactions
app.post('/api/transactions', (req, res) => {
    data.transactions = req.body.transactions;
    res.json({ status: 'success', message: 'Transactions synced' });
});

// Sync devices
app.post('/api/devices', (req, res) => {
    data.registeredDevices = req.body.devices;
    res.json({ status: 'success', message: 'Devices synced' });
});

// Add single product
app.post('/api/product', (req, res) => {
    data.products.push(req.body);
    res.json({ status: 'success', product: req.body });
});

// Add single transaction
app.post('/api/transaction', (req, res) => {
    data.transactions.push(req.body);
    res.json({ status: 'success', transaction: req.body });
});

// Update product
app.put('/api/product/:index', (req, res) => {
    const index = parseInt(req.params.index);
    if (index >= 0 && index < data.products.length) {
        data.products[index] = req.body;
        res.json({ status: 'success', product: req.body });
    } else {
        res.status(404).json({ status: 'error', message: 'Product not found' });
    }
});

// Delete transaction
app.delete('/api/transaction/:id', (req, res) => {
    const id = req.params.id;
    const index = data.transactions.findIndex(t => t.id === id);
    if (index !== -1) {
        const deleted = data.transactions.splice(index, 1);
        res.json({ status: 'success', transaction: deleted[0] });
    } else {
        res.status(404).json({ status: 'error', message: 'Transaction not found' });
    }
});

// Register device
app.post('/api/device/register', (req, res) => {
    const device = req.body;
    const existing = data.registeredDevices.findIndex(d => d.id === device.id);
    
    if (existing === -1) {
        if (data.registeredDevices.length >= 3) {
            res.status(403).json({ status: 'error', message: 'Maximum 3 devices allowed' });
        } else {
            data.registeredDevices.push(device);
            res.json({ status: 'success', device });
        }
    } else {
        data.registeredDevices[existing].lastLogin = device.lastLogin;
        res.json({ status: 'success', device: data.registeredDevices[existing] });
    }
});

// Remove device
app.delete('/api/device/:id', (req, res) => {
    const id = req.params.id;
    const index = data.registeredDevices.findIndex(d => d.id === id);
    if (index !== -1) {
        const deleted = data.registeredDevices.splice(index, 1);
        res.json({ status: 'success', device: deleted[0] });
    } else {
        res.status(404).json({ status: 'error', message: 'Device not found' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
