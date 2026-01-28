"use client";
import React, { useEffect, useState } from 'react'
import CardBox from "@/app/components/shared/CardBox";
import { Icon } from '@iconify/react/dist/iconify.js';
import { Badge, Button, Checkbox, Modal, Table, TextInput, Tooltip } from 'flowbite-react';
import Link from 'next/link';
import {dataCotizaciones} from "./data-list-cotizaciones"

function List() {
    //const { invoices } = useContext(InvoiceContext);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState("All");
    const [selectedProducts, setSelectedProducts] = useState<any>([]);
    const [selectAll, setSelectAll] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  // Filter invoices based on search term
  const filteredInvoices = dataCotizaciones.filter(
    (dataCotizaciones: { billFrom: string; billTo: string; status: string }) => {
      return (
        (dataCotizaciones.billFrom.toLowerCase().includes(searchTerm.toLowerCase()) ||
          dataCotizaciones.billTo.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (activeTab === "All" || dataCotizaciones.status === activeTab)
      );
    }
  ); 

  const handleTabClick = (tabName: string) => {
    setActiveTab(tabName);
  };

  // Calculate the counts for different statuses
  /* const Shipped = invoices.filter(
    (t: { status: string }) => t.status === "Shipped"
  ).length;
  const Delivered = invoices.filter(
    (t: { status: string }) => t.status === "Delivered"
  ).length;
  const Pending = invoices.filter(
    (t: { status: string }) => t.status === "Pending"
  ).length; */

  // Toggle all checkboxes
  /* const toggleSelectAll = () => {
    const selectAllValue = !selectAll;
    setSelectAll(selectAllValue);
    if (selectAllValue) {
      setSelectedProducts(invoices.map((invoice: { id: any }) => invoice.id));
    } else {
      setSelectedProducts([]);
    }
  }; */

  // Toggle individual product selection
  const toggleSelectProduct = (productId: any) => {
    const index = selectedProducts.indexOf(productId);
    if (index === -1) {
      setSelectedProducts([...selectedProducts, productId]);
    } else {
      setSelectedProducts(
        selectedProducts.filter((id: any) => id !== productId)
      );
    }
  };

  // Handle opening delete confirmation dialog
  const handleDelete = () => {
    setOpenDeleteDialog(true);
  };

  // Handle confirming deletion of selected products
  const handleConfirmDelete = async () => {
    for (const productId of selectedProducts) {
      //await deleteInvoice(productId);
    }
    setSelectedProducts([]);
    setSelectAll(false);
    setOpenDeleteDialog(false);
  };

  // Handle closing delete confirmation dialog
  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
  };

  useEffect(() => {
    const isPageRefreshed = sessionStorage.getItem("isPageRefreshed");
    if (isPageRefreshed === "true") {
      console.log("page refreshed");
      sessionStorage.removeItem("isPageRefreshed");
    }
  }, [location]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.setItem("isPageRefreshed", "true");
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

    return (
            <CardBox>
                <div className="overflow-x-auto">
                    <div className="flex justify-between overflow-x-auto gap-6 ">
                        {/* Summary sections */}
                        <div
                        className={`flex gap-3 items-center sm:w-3/12 w-full mb-2 cursor-pointer p-5 rounded-lg hover:bg-muted dark:hover:bg-darkmuted ${
                            activeTab == "All" ? "bg-muted dark:bg-darkmuted" : null
                        }   `}
                        onClick={() => handleTabClick("All")}
                        >
                        <div className="h-14 w-14 rounded-full border-2 border-primary text-primary flex justify-center items-center">
                            <Icon icon="solar:tag-horizontal-broken" height={25} />
                        </div>
                        <div>
                            <h5 className="text-base">Total</h5>
                            <p className="text-darklink">{}NUM cotizaciones</p>
                            <h6 className="text-sm">$46,218.04</h6>
                        </div>
                        </div>
                        <div
                        className={`flex gap-3 items-center sm:w-3/12 w-full mb-2 cursor-pointer p-5 rounded-lg hover:bg-muted dark:hover:bg-darkmuted ${
                            activeTab == "Shipped" ? "bg-muted dark:bg-darkmuted" : null
                        }`}
                        onClick={() => handleTabClick("Shipped")}
                        >
                        <div className="h-14 w-14 rounded-full border-2 border-success text-success flex justify-center items-center">
                            <Icon icon="solar:shield-up-linear" height={25} />
                        </div>
                        <div>
                            <h5 className="text-base">Enviadas</h5>
                            <p className="text-darklink">{}NUM cotizaciones</p>
                            <h6 className="text-sm">$23,110.23</h6>
                        </div>
                        </div>
                        <div
                        className={`flex gap-3 items-center sm:w-3/12 w-full mb-2 cursor-pointer p-5 rounded-lg hover:bg-muted dark:hover:bg-darkmuted ${
                            activeTab == "Delivered" ? "bg-muted dark:bg-darkmuted" : null
                        }`}
                        onClick={() => handleTabClick("Delivered")}
                        >
                        <div className="h-14 w-14 rounded-full border-2 border-secondary text-secondary flex justify-center items-center">
                            <Icon icon="solar:map-point-wave-linear" height={25} />
                        </div>
                        <div>
                            <h5 className="text-base">Entregadas</h5>
                            <p className="text-darklink">{}NUM cotizaciones</p>
                            <h6 className="text-sm">$13,825.05</h6>
                        </div>
                        </div>
                        <div
                        className={`flex gap-3 items-center sm:w-3/12 w-full mb-2  cursor-pointer p-5 rounded-lg hover:bg-muted dark:hover:bg-darkmuted ${
                            activeTab == "Pending" ? "bg-muted dark:bg-darkmuted" : null
                        }`}
                        onClick={() => handleTabClick("Pending")}
                        >
                        <div className="h-14 w-14 rounded-full border-2 border-warning text-warning flex justify-center items-center">
                            <Icon icon="solar:camera-rotate-broken" height={25} />
                        </div>
                        <div>
                            <h5 className="text-base">Pendientes</h5>
                            <p className="text-darklink">{}NUM cotizaciones</p>
                            <h6 className="text-sm">$4,655.63</h6>
                        </div>
                        </div>
                    </div>
                    <div className="sm:flex justify-between my-6">
                        <div>
                        <TextInput
                            id="dis"
                            type="text"
                            className="form-control"
                            placeholder="search"
                            value={searchTerm}
                            icon={() => <Icon icon="solar:magnifer-line-duotone" height={18} />}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        </div>
                        <Button color={"primary"} className="sm:w-fit w-full sm:mt-0 mt-4">
                        <Link href="/cotizaciones/new">Nueva cotización</Link>
                        </Button>
                    </div>

                    <div className="overflow-x-auto">
                        <Table hoverable>
                        <Table.Head>
                            <Table.HeadCell className="p-4">
                            {/* <Checkbox
                                className="checkbox"
                                checked={selectAll}
                                //onChange={toggleSelectAll}
                            /> */}
                            </Table.HeadCell>
                            <Table.HeadCell>ID</Table.HeadCell>
                            <Table.HeadCell>BILL FROM</Table.HeadCell>
                            <Table.HeadCell>BILL TO</Table.HeadCell>
                            <Table.HeadCell>TOTAL COSTO</Table.HeadCell>
                            <Table.HeadCell>ESTATUS</Table.HeadCell>
                            <Table.HeadCell className="text-center">ACCIONES</Table.HeadCell>
                        </Table.Head>
                        <Table.Body className="divide-y divide-border dark:divide-darkborder">
                            {filteredInvoices.map(
                            (dataCotizaciones: {
                                id: any;
                                billFrom: any;
                                billTo: any;
                                totalCost: any;
                                status: any;
                            }) => (
                                <Table.Row key={dataCotizaciones.id}>
                                <Table.Cell className="p-4">
                                    <Checkbox
                                    className="checkbox"
                                    onChange={() => toggleSelectProduct(dataCotizaciones.id)}
                                    checked={selectedProducts.includes(dataCotizaciones.id)}
                                    />
                                </Table.Cell>
                                <Table.Cell className="whitespace-nowrap">
                                    <h5 className="text-sm">{dataCotizaciones.id}</h5>
                                </Table.Cell>
                                <Table.Cell>
                                    <h5 className="text-sm">{dataCotizaciones.billFrom}</h5>
                                </Table.Cell>
                                <Table.Cell className="text-ld">{dataCotizaciones.billTo}</Table.Cell>
                                <Table.Cell className="text-ld">
                                    {dataCotizaciones.totalCost}
                                </Table.Cell>
                                <Table.Cell>
                                    {dataCotizaciones.status === "Shipped" ? (
                                    <Badge color="success">{dataCotizaciones.status}</Badge>
                                    ) : dataCotizaciones.status === "Delivered" ? (
                                    <Badge color="secondary">{dataCotizaciones.status}</Badge>
                                    ) : dataCotizaciones.status === "Pending" ? (
                                    <Badge color="warning">{dataCotizaciones.status}</Badge>
                                    ) : (
                                    ""
                                    )}
                                </Table.Cell>
                                <Table.Cell className="text-center">
                                    <div className="flex justify-center gap-3">
                                    <Tooltip content="Edit Invoice" placement="bottom">
                                        <Button className="btn-circle p-0 mb-2 bg-lightsuccess  text-success hover:bg-success hover:text-white">
                                        <Link href={`/apps/invoice/edit/${dataCotizaciones.billFrom}`}>
                                            <Icon icon="solar:pen-outline" height={18} />
                                        </Link>
                                        </Button>
                                    </Tooltip>
                                    <Tooltip content="View Invoice" placement="bottom">
                                        <Button
                                        color={"lightprimary"}
                                        className="btn-circle p-0 mb-2"
                                        >
                                        <Link
                                            href={`/apps/invoice/detail/${dataCotizaciones.billFrom}`}
                                        >
                                            <Icon icon="solar:eye-outline" height={18} />
                                        </Link>
                                        </Button>
                                    </Tooltip>
                                    <Tooltip content="Delete Invoice" placement="bottom">
                                        <Button
                                        color={"lighterror"}
                                        className="btn-circle p-0 mb-2"
                                        onClick={() => {
                                            setSelectedProducts([dataCotizaciones.id]);
                                            handleDelete();
                                        }}
                                        >
                                        <Icon
                                            icon="solar:trash-bin-minimalistic-outline"
                                            height={18}
                                        />
                                        </Button>
                                    </Tooltip>
                                    </div>
                                </Table.Cell>
                                </Table.Row>
                            )
                            )}
                        </Table.Body>
                        </Table>
                    </div>
                    <Modal
                        show={openDeleteDialog}
                        onClose={handleCloseDeleteDialog}
                        size={"md"}
                    >
                        <Modal.Body>
                        <p className="text-center text-lg text-ld">
                            ¿Está seguro de que desea eliminar los productos seleccionados?
                        </p>
                        </Modal.Body>
                        <Modal.Footer className="mx-auto">
                        <Button color="lighterror" onClick={handleCloseDeleteDialog}>
                            Cancelar
                        </Button>
                        <Button color="error" onClick={handleConfirmDelete}>
                            Eliminar
                        </Button>
                        </Modal.Footer>
                    </Modal>
                    </div>
            </CardBox>
    )
}
export default List;
