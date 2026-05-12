import streamlit as st
import pandas as pd
from lib.api import get_messages, send_message

st.set_page_config(page_title="Inbox", layout="wide")
st.title("💬 Inbox")

col1, col2 = st.columns([3, 1])
with col2:
    if st.button("🔄 Refresh"):
        st.rerun()

messages = get_messages()
if messages:
    df = pd.DataFrame(messages)[["fromNumber", "text", "direction", "createdAt"]]
    df.columns = ["From", "Message", "Direction", "Time"]
    st.dataframe(df, use_container_width=True, height=400)
else:
    st.info("Belum ada pesan masuk. Kirim WA ke nomor yang di-scan.")

st.divider()
st.subheader("Balas Cepat")
with st.form("quick_reply"):
    to = st.text_input("Nomor (628...)")
    text = st.text_area("Pesan")
    if st.form_submit_button("Kirim"):
        if to and text:
            res = send_message(to, text)
            st.success(f"Terkirim — ID: {res.get('waMessageId', '-')}")
        else:
            st.error("Isi nomor dan pesan dulu.")
