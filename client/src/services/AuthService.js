const server = import.meta.env.VITE_SERVER_URL || "http://localhost:3000";

export const handleLoginSubmit = async (formData, navigateTo, setAuth) => {
    try {
        const response = await fetch(`${server}/auth/login`, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
            credentials: "include"
        });
        
        const data = await response.json();
        
        if (response.ok && data.accessToken) {
            setAuth({ accessToken: data.accessToken });
            
            // Check if user has already uploaded their resume
            const hasResume = localStorage.getItem("Resume") === "true";
            if (hasResume) {
                navigateTo("/");  // Go to landing/home page
            } else {
                navigateTo("/upload");  // Go to upload page
            }
            
            return data.accessToken;
        } else {
            console.error("Login failed:", data.message);
            throw new Error(data.error || "Login failed");
        }
    } catch (error) {
        console.error("Login error:", error);
        throw error;
    }
};

export const handleSignupSubmit = async (formData) => {
    try {
        const response = await fetch(`${server}/auth/register`, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Signup error:", error);
        return error;
    }
};

export const handleOTPSubmit = async (email) =>{
    const response = await fetch(`http://localhost:3000/otp/send`,{
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
    });
    return response.json();
};
export const handleOTPReceive = async (otp,email) =>{
    const response = await fetch(`http://localhost:3000/otp/receive` , {
        method : "POST" , 
        body : JSON.stringify({ otp , email }),
        headers : {
            'Content-Type' : 'application/json',
        }
    });
    return response.json();
};