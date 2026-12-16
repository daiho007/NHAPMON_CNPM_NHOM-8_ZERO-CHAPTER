
// TV3 - Chức năng đăng ký tài khoản ZeroChapter
// Phiên bản thử nghiệm Frontend

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();

        const email = document.getElementById("registerEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("registerPassword").value;

        const confirmPassword = document.getElementById("confirmPassword").value;

        const message = document.getElementById("registerMessage");

        function showMessage(text, type) {
            message.textContent = text;
            message.className = type;
        }

        // Kiểm tra họ tên
        if (name.length < 2) {
            showMessage("Vui lòng nhập họ tên hợp lệ!", "error");
            return;
        }

        // Kiểm tra email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            showMessage("Email không hợp lệ!", "error");
            return;
        }

        // Kiểm tra mật khẩu
        if (password.length < 8) {
            showMessage("Mật khẩu phải có ít nhất 8 ký tự!", "error");
            return;
        }

        // Kiểm tra xác nhận mật khẩu
        if (password !== confirmPassword) {
            showMessage("Mật khẩu xác nhận không khớp!", "error");
            return;
        }

        try {
            // Lấy danh sách tài khoản thử nghiệm
            const users = JSON.parse(
                localStorage.getItem("zerochapter_demo_users") || "[]"
            );

            // Kiểm tra email đã tồn tại
            const existingUser = users.find(
                user => user.email === email
            );

            if (existingUser) {
                showMessage("Email này đã được đăng ký!", "error");
                return;
            }

            // Tạo hồ sơ tài khoản thử nghiệm
            const newUser = {
                userId: crypto.randomUUID(),
                name: name,
                email: email,
                role: "member"
            };

            users.push(newUser);

            // Lưu hồ sơ thử nghiệm, không lưu mật khẩu
            localStorage.setItem(
                "zerochapter_demo_users",
                JSON.stringify(users)
            );

            showMessage(
                "Đăng ký thử nghiệm thành công!",
                "success"
            );

            registerForm.reset();

        } catch (error) {
            showMessage(
                "Không thể lưu tài khoản. Vui lòng thử lại!",
                "error"
            );
        }
    });
}
