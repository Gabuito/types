//! Compiles llhttp, which vendor.sh downloads from the Node repository, for differ.rs.
fn main() {
    println!("cargo:rerun-if-changed=vendor");
    println!("cargo:rerun-if-changed=src/llhttp.c");
    if std::path::Path::new("vendor/src/llhttp.c").exists() {
        cc::Build::new().files(["vendor/src/llhttp.c", "vendor/src/api.c", "vendor/src/http.c", "src/llhttp.c"]).include("vendor/include").opt_level(3).warnings(false).compile("llhttp");
    }
}
