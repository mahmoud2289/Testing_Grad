export const getUserInfo = async (token) => {
    const response = await fetch(`http://localhost:3000/user/`, {
        method: 'GET',
        headers: {
            'Authorization': `${token}`
        }
    });
    const data = await response.json();
    return data;
};