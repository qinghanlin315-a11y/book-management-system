const loginForm = document.querySelector("#login-form");
const roleButtons = document.querySelectorAll("[data-role]");
const accountInput = document.querySelector("#account");
const errorMessage = document.querySelector("#login-error");
let selectedRole = "student";

roleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedRole = button.dataset.role;
    roleButtons.forEach((roleButton) => {
      const isSelected = roleButton === button;
      roleButton.classList.toggle("is-active", isSelected);
      roleButton.setAttribute("aria-pressed", String(isSelected));
    });
    accountInput.placeholder = selectedRole === "student"
      ? "请输入学生学号"
      : "请输入管理员账号";
    errorMessage.hidden = true;
  });
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const account = accountInput.value.trim();
  const password = document.querySelector("#password").value;
  const validAccount = selectedRole === "admin"
    ? account === "admin"
    : account === "20230001";

  if (!validAccount || password !== "123456") {
    errorMessage.textContent = "账号、密码或登录身份不匹配，请核对演示账号后重试。";
    errorMessage.hidden = false;
    return;
  }

  const user = selectedRole === "admin"
    ? { role: "admin", account, name: "系统管理员" }
    : { role: "student", account, name: "林晓" };
  const remember = document.querySelector("#remember").checked;
  const storage = remember ? localStorage : sessionStorage;
  localStorage.removeItem("library-demo-user");
  sessionStorage.removeItem("library-demo-user");
  storage.setItem("library-demo-user", JSON.stringify(user));
  window.location.href = "portal.html#dashboard";
});
