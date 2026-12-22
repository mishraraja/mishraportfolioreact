import url from "./site-index.json?url";

let pending;
export async function loadEntries() {
  if (!pending) {
    pending = fetch(url).then(response => {
      if (!response.ok) throw new Error("Lesson index unavailable");
      return response.json();
    }).then(entries => {
      if (!Array.isArray(entries)) throw new Error("Invalid lesson index");
      return entries;
    }).catch(error => {
      pending = null;
      throw error;
    });
  }
  return pending;
}
