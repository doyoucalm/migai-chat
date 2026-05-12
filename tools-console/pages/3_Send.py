import streamlit as st
from lib.api import send_message

st.set_page_config(page_title="Send Message", layout="wide")
st.title("📤 Send Message")
st.caption("Test outbound via Evolution API.")

with st.form("send_form"):
    to = st.text_input("Nomor Tujuan (628...)", placeholder="6281234567890")
    text = st.text_area("Pesan", height=150)
    submitted = st.form_submit_button("Kirim via WA")

if submitted:
    if not to or not text:
        st.error("Isi nomor dan pesan.")
    else:
        with st.spinner("Mengirim..."):
            res = send_message(to, text)
        if "waMessageId" in res or "id" in res:
            st.success(f"✅ Terkirim! ID: {res.get('waMessageId', res.get('id', '-'))}")
        else:
            st.error(f"Gagal: {res}")
