# JUDO i-soft

Monitor your JUDO i-soft water softener in Gladys: salt level, days of salt left, water counter and regeneration cycles. The data comes from the JUDO cloud (myjudo.eu), so the softener must be connected to your JUDO account.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **JUDO i-soft** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in:

- **JUDO account** and **Password**: the account you use in the JUDO app. The password is stored as a secret.
- **Low salt alert (days)**: the "salt running low" trigger fires below this many days of salt (default 14).
- **Refresh interval (s)**: how often the cloud is read (default 300, minimum 60).

Use **Test the connection** to check the account. Then open the Discovery tab and add your softener(s).

## Devices

Each softener exposes: salt level (%), salt autonomy (days), water counter (m³), regeneration running (on/off) and regeneration count. All are read-only.

## Scenes and dashboards

- Triggers: **Regeneration started** and **Salt running low** (with the softener and the days left as variables).
- Action: **Refresh the softeners** reads the cloud now and returns how many softeners answered.
- Widget **Water softener**: live values per softener, regeneration status and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-judo-i-soft/issues).
