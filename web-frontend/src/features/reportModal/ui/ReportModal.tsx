import Modal from "shared/ui/modal";
import { ReportForm } from "widgets/forms/report/ui/ReportForm";
import type { ReportModalTypes } from "../types/ReportModal.types";






const ReportModal = ({isOpen = false, onClose}: ReportModalTypes) => {
  return(
    <Modal isOpen={isOpen} onClose={onClose}>
      <ReportForm/>
    </Modal>
  )
}

export default ReportModal