import axios from "axios";
const API = axios.create({
    baseURL: "https://group-projects-m66l.vercel.app"
});
export default API;