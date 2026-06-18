function decodeJWT(token) {
    let base64Url = token.split(".")[1];
    let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    let jsonPayload = decodeURIComponent(
        atob(base64)
            .split("")
            .map(function (c) {
                return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
            })
            .join("")
    );
    return JSON.parse(jsonPayload);
}

async function handleCredentialResponse(response) {
    const responsePayload = decodeJWT(response.credential);

    const user = new User;
    user.uName = responsePayload.name;
    user.avatarURL = responsePayload.picture;
    user.gId = responsePayload.sub;
    user.email = responsePayload.email;

    const foundUser = await user.findUser();
    if (foundUser.exist) user.login(foundUser.user);
    else user.signUp();
}

class User {
    uName;
    avatarURL;
    gId;
    email;

    async signUp() {
        const res = await fetch("http://localhost:3000/api/signup", {
            method: "POST",
            mode: "cors",
            body: new Blob([JSON.stringify(this)], {
                type: "application/json"
            })
        });

        if (await res.json().success) {
            window.localStorage.setItem("user", JSON.stringify(await res.json().user));
            location = "http://localhost:3000/Journal/";
        }
    }

    async findUser() {
        return await fetch("http://localhost:3000/api/search_user", {
            method: "POST",
            mode: "cors",
            body: new Blob([JSON.stringify(this)], {
                type: "application/json"
            })
        }).then(async res => {
            return await res.json();
        }).then(async res => {
            return await { exist: res.exists, user: res.user };
        });
    }

    login(user) {
        window.localStorage.setItem("user", JSON.stringify(user));

        location = "http://localhost:3000/Journal/";
    }
}