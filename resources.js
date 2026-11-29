for (const form of document.querySelectorAll(".resource-form")) {
  const button = form.querySelector("button");
  const status = form.parentElement.querySelector("[role=status]");
  const links = form.parentElement.querySelectorAll(".resource-link");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    status.textContent = "Unlocking…";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const data = await response.json();
      if (!response.ok) {
        status.textContent = data.error;
        return;
      }

      const urls = data.urls ?? [data.url];
      if (urls.length !== links.length || urls.some((url) => typeof url !== "string")) {
        throw new Error("Incomplete resource links");
      }
      links.forEach((link, index) => {
        link.href = urls[index];
        link.hidden = false;
      });
      links[0].focus();
      form.hidden = true;
      status.textContent = "Resource unlocked.";
    } catch {
      status.textContent = "Couldn’t reach the site. Please try again.";
    } finally {
      button.disabled = false;
    }
  });
}
