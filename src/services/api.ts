import axios from 'axios';

const api = axios.create({
    // Certifique-se de que a porta 7170 é a mesma do seu Swagger
    baseURL: 'https://sge-escola-api-dusb.onrender.com/api', // RENDER
   // baseURL: 'https://localhost:7170/api', 
    //baseURL: 'http://192.168.0.16:7170/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

export default api; 