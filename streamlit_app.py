import streamlit as st

def main():
    st.set_page_config(page_title="Exemple Streamlit App", page_icon="🚀", layout="centered")

    st.title("🚀 Exemple de streamlit_app.py")
    st.write(
        """
        Ceci est un **exemple minimal** d'application Streamlit.
        
        Vous pouvez l'exécuter avec la commande :
        ```bash
        streamlit run streamlit_app.py
        ```
        """
    )

    name = st.text_input("Entrez votre nom :")
    age = st.number_input("Entrez votre âge :", min_value=0, max_value=120, step=1)

    if st.button("Valider"):
        if name:
            st.success(f"Bonjour **{name}**, vous avez **{age} ans** 🎉")
        else:
            st.warning("Veuillez entrer votre nom.")

    st.divider()

    st.caption("Exemple généré automatiquement pour démarrer rapidement avec Streamlit.")

if __name__ == "__main__":
    main()
