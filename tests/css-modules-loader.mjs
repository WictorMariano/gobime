export async function load(url, context, nextLoad) {
  if (url.split("?")[0].endsWith(".css")) {
    return {
      format: "module",
      shortCircuit: true,
      source:
        "const styles = new Proxy({}, { get: (_target, key) => String(key) });\nexport default styles;\n",
    };
  }
  return nextLoad(url, context);
}
