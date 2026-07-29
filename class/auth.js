document.addEventListener("DOMContentLoaded", () => {
    const registerForm = document.getElementById("register-form");
    const loginForm = document.getElementById("login-form");

    function showMessage(form, message, isError = true) {
        let messageEl = form.querySelector(".form-message");

        if (!messageEl) {
            messageEl = document.createElement("p");
            messageEl.className = "form-message";
            form.insertBefore(messageEl, form.firstElementChild?.nextSibling || null);
        }

        messageEl.textContent = message;
        messageEl.classList.toggle("error", isError);
        messageEl.classList.toggle("success", !isError);
    }

    registerForm?.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = registerForm.fullName.value.trim();
        const email = registerForm.email.value.trim().toLowerCase();
        const password = registerForm.password.value;
        const confirmPassword = registerForm.confirmPassword.value;

        if (name.length < 2) {
            showMessage(registerForm, "Please enter your full name.");
            return;
        }

        if (!email.includes("@")) {
            showMessage(registerForm, "Please enter a valid email address.");
            return;
        }

        if (password.length < 6) {
            showMessage(registerForm, "Password must be at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            showMessage(registerForm, "Passwords do not match.");
            return;
        }

        const users = getUsers();
        if (users.some((user) => user.email === email)) {
            showMessage(registerForm, "An account with this email already exists.");
            return;
        }

        users.push({ name, email, password });
        saveUsers(users);
        showMessage(registerForm, "Account created! Redirecting to login...", false);

        setTimeout(() => {
            window.location.href = "Login.htm";
        }, 1200);
    });

    loginForm?.addEventListener("submit", (event) => {
        event.preventDefault();

        const email = loginForm.email.value.trim().toLowerCase();
        const password = loginForm.password.value;
        const remember = loginForm.remember?.checked;

        const user = getUsers().find(
            (entry) => entry.email === email && entry.password === password
        );

        if (!user) {
            showMessage(loginForm, "Invalid email or password.");
            return;
        }

        setSession(user);

        if (remember) {
            localStorage.setItem("roseA_remember", email);
        } else {
            localStorage.removeItem("roseA_remember");
        }

        showMessage(loginForm, "Login successful! Redirecting...", false);

        setTimeout(() => {
            window.location.href = "Website2.html";
        }, 900);
    });

    const rememberedEmail = localStorage.getItem("roseA_remember");
    if (rememberedEmail && loginForm?.email) {
        loginForm.email.value = rememberedEmail;
        if (loginForm.remember) {
            loginForm.remember.checked = true;
        }
    }
});
