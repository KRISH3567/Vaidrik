import { useState } from "react";
import { deleteCabinetItem, fetchBulletins, fetchCabinet, saveToCabinet, simulateCabinetRecall } from "@/lib/api";
import type { BulletinItem, CabinetItem, VerifyRequest } from "@/types";

interface UseCabinetActionsOptions {
  deviceId: string;
  setBulletins: (items: BulletinItem[]) => void;
  setErrorBanner: (msg: string | null) => void;
}

/** Encapsulate Home Box CRUD and live CDSCO recall notice simulation for a device workspace. */
export function useCabinetActions({ deviceId, setBulletins, setErrorBanner }: UseCabinetActionsOptions) {
  const [cabinet, setCabinet] = useState<CabinetItem[]>([]);
  const [cabinetLoading, setCabinetLoading] = useState<boolean>(true);
  const [savingCabinet, setSavingCabinet] = useState(false);
  const [savedToCabinet, setSavedToCabinet] = useState(false);
  const [simulatingRecall, setSimulatingRecall] = useState(false);
  const [simulationNotice, setSimulationNotice] = useState<string | null>(null);

  async function handleSaveToCabinet(form: VerifyRequest) {
    if (!form.medicine_name.trim() || !form.batch_number.trim()) return;
    setSavingCabinet(true);
    setErrorBanner(null);
    try {
      await saveToCabinet({
        device_id: deviceId,
        medicine_name: form.medicine_name,
        salt_composition: form.salt_composition,
        manufacturer: form.manufacturer,
        batch_number: form.batch_number,
        expiry_date: form.expiry_date,
        mrp_printed: form.mrp_printed,
        units: form.units,
      });
      const updated = await fetchCabinet(deviceId);
      setCabinet(updated);
      setSavedToCabinet(true);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Could not save strip to cabinet.");
    } finally {
      setSavingCabinet(false);
    }
  }

  async function handleSimulateRecall() {
    setSimulatingRecall(true);
    setErrorBanner(null);
    try {
      const res = await simulateCabinetRecall(deviceId);
      setCabinet(res.items);
      const updatedBulletins = await fetchBulletins();
      setBulletins(updatedBulletins);
      setSimulationNotice(
        res.flagged_cabinet_items > 0
          ? `December 2026 CDSCO notice (${res.simulated_alert_id}) arrived: ${res.flagged_cabinet_items} saved medicine strip(s) in your cabinet now show a safety alert.`
          : `Notice ${res.simulated_alert_id} (batch ${res.simulated_batch}) checked. Save the Glycomet-500 SR sample first if you would like to watch an existing item update live.`
      );
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Notice check failed.");
    } finally {
      setSimulatingRecall(false);
    }
  }

  async function handleDeleteCabinetItem(id: number) {
    setErrorBanner(null);
    try {
      await deleteCabinetItem(id, deviceId);
      setCabinet((prev) => prev.filter((item) => item.id !== id));
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : "Could not remove item.");
    }
  }

  return {
    cabinet,
    setCabinet,
    cabinetLoading,
    setCabinetLoading,
    savingCabinet,
    savedToCabinet,
    setSavedToCabinet,
    simulatingRecall,
    simulationNotice,
    handleSaveToCabinet,
    handleSimulateRecall,
    handleDeleteCabinetItem,
  };
}
