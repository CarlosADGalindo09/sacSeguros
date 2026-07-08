import {
  Dialog,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";

interface LoadingProp{
    isOpenDialogo:Boolean | any;
    closeDialogo:()=>void;
    title:String;
    content:String;
}

export default function DialogoModal({isOpenDialogo=false,closeDialogo,title='',content=''}:LoadingProp) {

  if (!isOpenDialogo) return null;

  return (
    <>
        <Dialog
        open={isOpenDialogo}
        onClose={closeDialogo}
        transition
        className='fixed inset-0 flex w-screen items-center justify-center bg-black/30 p-4 transition duration-300 ease-out data-[closed]:opacity-0 z-50'>
        <div className='fixed inset-0 z-50 w-screen overflow-y-auto'>
        <div className='flex min-h-full items-center justify-center p-4'>
            <DialogPanel
            transition
            className='w-full max-w-md rounded-lg bg-white dark:bg-darkgray p-6 shadow-md dark:dark-shadow-md '>
            <DialogTitle as='h3' className='text-lg font-semibold text-ld'>
                {title}
            </DialogTitle>
            <p className='mt-2 text-sm text-darklink'>
                {content}
            </p>
            <div className='mt-4 flex gap-3'>
                <button
                onClick={closeDialogo}
                className='ui-button-small bg-error px-6'>
                Cerrar
                </button>
            </div>
            </DialogPanel>
        </div>
        </div>
    </Dialog>
    </>
    
  );
}