import { fetchData } from "../server"

export const getAdminData = async(endpoint : string)=>{
    const data = await fetchData(endpoint)
    return data
}