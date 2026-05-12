import streamlit as st
from lib.api import execute_tool, list_tools

st.set_page_config(page_title="Tool Tester", layout="wide")
st.title("🛠 Tool Tester")

tools = list_tools()
tool_names = [t["id"] for t in tools] if tools else ["cek_ongkir", "cek_resi"]
tool = st.selectbox("Pilih Tool", tool_names)

st.divider()

if tool == "cek_ongkir":
    st.subheader("📦 Cek Ongkir (Biteship)")
    with st.form("ongkir_form"):
        col1, col2 = st.columns(2)
        with col1:
            origin = st.text_input("Kode Pos Asal", "55281", help="5 digit — contoh: 55281 (Yogya)")
        with col2:
            dest = st.text_input("Kode Pos Tujuan", "10110", help="5 digit — contoh: 10110 (Jakpus)")

        weight = st.number_input("Berat (gram)", min_value=100, max_value=30000, value=1000, step=100)
        couriers = st.multiselect(
            "Kurir",
            ["jne", "jnt", "sicepat", "anteraja", "pos", "tiki", "ninja"],
            default=["jne", "jnt", "sicepat"],
        )

        if st.form_submit_button("Hitung Ongkir"):
            with st.spinner("Menghubungi Biteship..."):
                result = execute_tool("cek_ongkir", {
                    "originPostalCode": origin,
                    "destinationPostalCode": dest,
                    "weight": weight,
                    "couriers": couriers,
                })

            if result.get("success"):
                st.success("Berhasil!")
                st.text(result.get("formatted", ""))
                with st.expander("Raw JSON"):
                    st.json(result)
            else:
                st.error(result.get("error", "Gagal"))

elif tool == "cek_resi":
    st.subheader("🔍 Cek Resi (Biteship)")
    with st.form("resi_form"):
        waybill = st.text_input("Nomor Resi", placeholder="JX1234567890")
        courier = st.selectbox("Kurir", ["jne", "jnt", "sicepat", "anteraja", "pos", "tiki", "ninja", "wahana"])

        if st.form_submit_button("Cek Resi"):
            if not waybill:
                st.error("Masukkan nomor resi dulu.")
            else:
                with st.spinner("Cek status pengiriman..."):
                    result = execute_tool("cek_resi", {
                        "waybillId": waybill,
                        "courierCode": courier,
                    })

                if result.get("success"):
                    st.success("Berhasil!")
                    st.text(result.get("formatted", ""))
                    with st.expander("Raw JSON"):
                        st.json(result)
                else:
                    st.error(result.get("error", "Gagal"))
