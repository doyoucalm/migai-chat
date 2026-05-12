import streamlit as st
from lib.api import api_health

st.set_page_config(page_title="Migai Console", layout="wide", page_icon="🚀")
st.title("🚀 Migai Chat — Dev Console")
st.caption("Sprint 0 internal console. UI proper di Next.js setelah loop terbukti.")

health = api_health()
api_ok = health.get("status") == "ok"
evolution_status = health.get("evolution", "unknown")

col1, col2, col3 = st.columns(3)
with col1:
    st.metric("API", "✅ Up" if api_ok else "❌ Down")
with col2:
    st.metric("Evolution Instance", evolution_status)
with col3:
    st.metric("Instance", health.get("instance", "-"))

if not api_ok:
    st.warning("API tidak bisa dihubungi. Pastikan `npm run dev` sudah jalan di apps/api.")
