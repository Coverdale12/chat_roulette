import { Modal } from "shared/ui";
import { ReportForm } from "widgets/forms";
import type { ReportModalTypes } from "../types/report-modal.types";




const ReportModal = ({ isOpen = false, onClose }: ReportModalTypes) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ReportForm />
    </Modal>
  )
}

export default ReportModal