import javax.swing.JOptionPane;

/*
 * Registrar obra - Tabla obras de la base de datos bdmuseo
 * Versión en Java del formulario index.html usando JOptionPane y switch.
 */
public class RegistrarObra {

    public static void main(String[] args) {

        // Variables donde guardamos lo que escribe el usuario
        int codobra, opcion, nrestauraciones;
        double valoracion;
        String nombreobra, artista, tipo, estilo, sala, estado, fecadquisicion, sigrevision;

        // ---------- Bienvenida ----------
        JOptionPane.showMessageDialog(null, "REGISTRAR OBRA\n\nTabla obras de la base de datos bdmuseo");

        // ---------- Código de obra ----------
        codobra = Integer.parseInt(JOptionPane.showInputDialog("Código de obra:"));

        // ---------- Nombre de la obra ----------
        nombreobra = JOptionPane.showInputDialog("Nombre de la obra:");

        // ---------- Artista ----------
        opcion = Integer.parseInt(JOptionPane.showInputDialog(
                "Elige un artista:\n"
                + "1 - Diego Velázquez\n"
                + "2 - Francisco de Goya\n"
                + "3 - Pablo Picasso\n"
                + "4 - Salvador Dalí"));

        switch (opcion) {
            case 1:
                artista = "Diego Velázquez";
                break;
            case 2:
                artista = "Francisco de Goya";
                break;
            case 3:
                artista = "Pablo Picasso";
                break;
            case 4:
                artista = "Salvador Dalí";
                break;
            default:
                artista = "Opción no válida";
        }

        // ---------- Tipo de obra ----------
        opcion = Integer.parseInt(JOptionPane.showInputDialog(
                "Elige un tipo de obra:\n"
                + "1 - Pintura\n"
                + "2 - Escultura\n"
                + "3 - Grabado"));

        switch (opcion) {
            case 1:
                tipo = "Pintura";
                break;
            case 2:
                tipo = "Escultura";
                break;
            case 3:
                tipo = "Grabado";
                break;
            default:
                tipo = "Opción no válida";
        }

        // ---------- Estilo ----------
        opcion = Integer.parseInt(JOptionPane.showInputDialog(
                "Elige un estilo:\n"
                + "1 - Barroco\n"
                + "2 - Romanticismo\n"
                + "3 - Cubismo\n"
                + "4 - Surrealismo"));

        switch (opcion) {
            case 1:
                estilo = "Barroco";
                break;
            case 2:
                estilo = "Romanticismo";
                break;
            case 3:
                estilo = "Cubismo";
                break;
            case 4:
                estilo = "Surrealismo";
                break;
            default:
                estilo = "Opción no válida";
        }

        // ---------- Sala ----------
        opcion = Integer.parseInt(JOptionPane.showInputDialog(
                "Elige una sala:\n"
                + "1 - Sala 1\n"
                + "2 - Sala 2\n"
                + "3 - Sala 3"));

        switch (opcion) {
            case 1:
                sala = "Sala 1";
                break;
            case 2:
                sala = "Sala 2";
                break;
            case 3:
                sala = "Sala 3";
                break;
            default:
                sala = "Opción no válida";
        }

        // ---------- Valoración ----------
        valoracion = Double.parseDouble(JOptionPane.showInputDialog("Valoración (€):"));

        // ---------- Número de restauraciones ----------
        nrestauraciones = Integer.parseInt(JOptionPane.showInputDialog("Número de restauraciones:"));

        // ---------- Estado ----------
        opcion = Integer.parseInt(JOptionPane.showInputDialog(
                "Elige el estado de la obra:\n"
                + "1 - Expuesta\n"
                + "2 - Almacenada\n"
                + "3 - En restauración"));

        switch (opcion) {
            case 1:
                estado = "Expuesta";
                break;
            case 2:
                estado = "Almacenada";
                break;
            case 3:
                estado = "En restauración";
                break;
            default:
                estado = "Opción no válida";
        }

        // ---------- Fechas ----------
        fecadquisicion = JOptionPane.showInputDialog("Fecha de adquisición (dd/mm/aaaa):");
        sigrevision = JOptionPane.showInputDialog("Siguiente revisión (dd/mm/aaaa):");

        // ---------- Resumen final (equivale a gracias.html) ----------
        JOptionPane.showMessageDialog(null,
                "¡GRACIAS! La obra se ha registrado con estos datos:\n\n"
                + "Código de obra: " + codobra + "\n"
                + "Nombre de la obra: " + nombreobra + "\n"
                + "Artista: " + artista + "\n"
                + "Tipo de obra: " + tipo + "\n"
                + "Estilo: " + estilo + "\n"
                + "Sala: " + sala + "\n"
                + "Valoración: " + valoracion + " €\n"
                + "Número de restauraciones: " + nrestauraciones + "\n"
                + "Estado: " + estado + "\n"
                + "Fecha de adquisición: " + fecadquisicion + "\n"
                + "Siguiente revisión: " + sigrevision);
    }
}
