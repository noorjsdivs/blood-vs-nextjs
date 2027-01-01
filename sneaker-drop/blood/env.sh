# Finds Blood, Tailwind and the WebAssembly linker. Used by build.sh and dev.sh.
export PATH="$HOME/.blood/bin:$PATH"
TAILWIND="${TAILWIND:-../../.tools/tailwindcss}"
if [ -z "${BLOOD_WASM_LD:-}" ] && ! command -v wasm-ld >/dev/null; then
  BLOOD_WASM_LD="$(rustc --print sysroot)/lib/rustlib/aarch64-apple-darwin/bin/gcc-ld/wasm-ld"
  export BLOOD_WASM_LD
fi
