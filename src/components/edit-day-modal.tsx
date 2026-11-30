import { Alert } from "react-native"

import EditFieldsModal from "@/components/edit-fields-modal"
import { createDay, updateDay } from "@/server/database"
import type { Day } from "@/constants/types"

interface Props {
  workoutId: number
  /** Día a editar; si no se pasa, el diálogo crea uno nuevo al final del entrenamiento. */
  day?: Day
  onSaved: (day: Day) => void
  onCancel: () => void
}

/** Diálogo para crear un día o editar su nombre y subtítulo. Se muestra mientras está montado. */
export default function EditDayModal({ workoutId, day, onSaved, onCancel }: Props) {
  const handleConfirm = async (values: Record<string, string>) => {
    const subtitle = values.subtitle || null
    try {
      if (day) {
        await updateDay(day.id, values.name, subtitle)
        onSaved({ ...day, name: values.name, subtitle })
      } else {
        onSaved(await createDay(workoutId, values.name, subtitle))
      }
    } catch (e) {
      console.error(e)
      Alert.alert("Error", "No se pudo guardar el día")
    }
  }

  return (
    <EditFieldsModal
      key={day?.id ?? "new"}
      visible
      title={day ? "Editar día" : "Nuevo día"}
      confirmText={day ? "Guardar" : "Añadir"}
      fields={[
        {
          key: "name",
          label: "Nombre",
          initialValue: day?.name ?? "",
          placeholder: "Lunes",
          validate: (v) => (v ? null : "El nombre es obligatorio"),
        },
        {
          key: "subtitle",
          label: "Subtítulo (opcional)",
          initialValue: day?.subtitle ?? "",
          placeholder: "Espalda + bíceps",
        },
      ]}
      onConfirm={handleConfirm}
      onCancel={onCancel}
    />
  )
}
